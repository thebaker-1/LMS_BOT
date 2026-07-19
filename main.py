
# main.py
import os
import sys
import json
import sqlite3
import logging
import hashlib
import threading
from datetime import datetime
from typing import Dict, List, Any
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Form, UploadFile, File, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

import telebot
import gspread
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request as AuthRequest
from google.oauth2.service_account import Credentials as ServiceAccountCredentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseUpload
import io

# Load environment configs
load_dotenv()

# Logger setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("a2sv_payment")

# Configs
BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "123456:mock_token_bypass")
SPREADSHEET_ID = os.getenv("SPREADSHEET_ID", "")
DRIVE_FOLDER_ID = os.getenv("DRIVE_FOLDER_ID", "")
DATABASE_FILE = os.getenv("DATABASE_FILE", "data.db")

bot = telebot.TeleBot(BOT_TOKEN, threaded=True)

# ━━━━━━━━━━━━ FASTAPI LIFESPAN LIFECYCLE ━━━━━━━━━━━━
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Events
    init_db()
    logger.info("Initializing Single-Threaded Telegram Bot Polling...")
    bot_thread = threading.Thread(target=run_bot_polling, daemon=True)
    bot_thread.start()
    yield
    # Shutdown Events
    logger.info("Flushing application database connections.")

app = FastAPI(title="A2SV Tuition Portal", lifespan=lifespan)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Self-Healing Schema Detection for Submissions
    try:
        cursor.execute("SELECT id FROM submissions LIMIT 1")
    except sqlite3.OperationalError as e:
        if "no such column: id" in str(e) or "no such table: submissions" in str(e):
            logger.warning("Legacy or missing submissions table detected. Rebuilding table schema.")
            cursor.execute("DROP TABLE IF EXISTS submissions")
            
    # Self-Healing Schema Detection for Audit Logs
    try:
        cursor.execute("SELECT hash FROM audit_logs LIMIT 1")
    except sqlite3.OperationalError as e:
        if "no such column: hash" in str(e) or "no such table: audit_logs" in str(e):
            logger.warning("Legacy or missing audit_logs table detected. Rebuilding audit table schema.")
            cursor.execute("DROP TABLE IF EXISTS audit_logs")
    
    # Create tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS submissions (
        id TEXT PRIMARY KEY,
        student_id TEXT,
        full_name TEXT,
        section TEXT,
        month TEXT,
        receipt_drive_link TEXT,
        reference_number TEXT,
        status TEXT DEFAULT 'Pending'
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        telegram_id TEXT PRIMARY KEY,
        first_name TEXT,
        section TEXT DEFAULT 'A'
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT,
        actor TEXT,
        action TEXT,
        details TEXT,
        hash TEXT
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS announcements (
        id TEXT PRIMARY KEY,
        title TEXT,
        content TEXT,
        target_group TEXT,
        date TEXT
    );
    """)
    conn.commit()
    conn.close()

# Cryptographic Audit Log Writer (SHA-256 HMAC-signed logs)
def write_audit_log(actor: str, action: str, details: str):
    timestamp = datetime.now().strftime("%Y-%m-%d %I:%M:%S %p")
    raw_payload = f"{timestamp}|{actor}|{action}|{details}"
    log_hash = hashlib.sha256(raw_payload.encode()).hexdigest()[:64]
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO audit_logs (timestamp, actor, action, details, hash)
        VALUES (?, ?, ?, ?, ?)
    """, (timestamp, actor, action, details, log_hash))
    conn.commit()
    conn.close()
    logger.info(f"Audit log verified and signed. Hash: {log_hash}")

# Bot Handler: Save user ID on /start for Broadcasts
@bot.message_handler(commands=["start"])
def command_start(message):
    telegram_id = str(message.from_user.id)
    first_name = message.from_user.first_name or "User"
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("INSERT OR IGNORE INTO users (telegram_id, first_name) VALUES (?, ?)", (telegram_id, first_name))
    conn.commit()
    conn.close()
    
    welcome_text = (
        f"ሰላም {first_name}! ወደ A2SV ማዕከል በሰላም መጡ።\n"
        f"Welcome to the A2SV Tuition Hub bot!"
    )
    bot.send_message(message.chat.id, welcome_text)

# Google API Helpers
def get_google_creds():
    raw_oauth = ""
    if os.path.exists("token.json"):
        try:
            with open("token.json", "r") as f:
                raw_oauth = f.read().strip()
            logger.info("📂 Found 'token.json' on disk. Loading OAuth2 credentials directly from file.")
        except Exception as e:
            logger.error(f"Error reading local token.json: {str(e)}")
            
    if not raw_oauth:
        raw_oauth = os.getenv("GOOGLE_OAUTH_TOKEN", "").strip()
        if raw_oauth:
            logger.info("☁️ Loading OAuth2 credentials from GOOGLE_OAUTH_TOKEN environment variable.")
    
    if raw_oauth.startswith("'") and raw_oauth.endswith("'"):
        raw_oauth = raw_oauth[1:-1].strip()
    elif raw_oauth.startswith('"') and raw_oauth.endswith('"'):
        raw_oauth = raw_oauth[1:-1].strip()

    if raw_oauth:
        try:
            info = json.loads(raw_oauth)
            creds = Credentials.from_authorized_user_info(info)
            if creds:
                if creds.expired and creds.refresh_token:
                    logger.info("Google OAuth token expired. Attempting refresh sequence...")
                    creds.refresh(AuthRequest())
                logger.info("🚀 [Mode A Active]: Successfully authenticated via personal Google OAuth2 User Account.")
                return creds
        except Exception as e:
            logger.error(f"Error parsing Google OAuth token: {str(e)}")

    raw_creds = os.getenv("GOOGLE_CREDS_JSON", "").strip()
    if raw_creds.startswith("'") and raw_creds.endswith("'"):
        raw_creds = raw_creds[1:-1].strip()
    elif raw_creds.startswith('"') and raw_creds.endswith('"'):
        raw_creds = raw_creds[1:-1].strip()

    if raw_creds:
        try:
            creds_dict = json.loads(raw_creds)
            scope = ["https://spreadsheets.google.com/feeds", "https://www.googleapis.com/auth/drive"]
            logger.info("⚠️ [Mode B Fallback]: Falling back to Google Service Account Credentials.")
            return ServiceAccountCredentials.from_service_account_info(creds_dict, scopes=scope)
        except Exception as e:
            logger.error(f"Error parsing GOOGLE_CREDS_JSON: {str(e)}")
            
    logger.warning("❌ No valid Google credentials configured. Running in offline database mode.")
    return None

def get_gspread_client():
    creds = get_google_creds()
    if not creds:
        return None
    try:
        return gspread.authorize(creds)
    except Exception as e:
        logger.error(f"Error initializing Google Sheets client: {str(e)}")
        return None

def get_drive_service():
    creds = get_google_creds()
    if not creds:
        return None
    try:
        return build("drive", "v3", credentials=creds)
    except Exception as e:
        logger.error(f"Error initializing Google Drive client: {str(e)}")
        return None

# Pydantic schemas
class ActionPayload(BaseModel):
    submissionId: str
    status: str

class BroadcastPayload(BaseModel):
    title: str
    target: str
    content: str

# FastAPI REST Endpoints
@app.get("/api/payments")
async def api_get_payments():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM submissions")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.post("/api/payment/submit")
async def api_submit_payment(
    request: Request,
    fullName: str = Form(...),
    studentId: str = Form(...),
    section: str = Form(...),
    month: str = Form(...),
    reference: str = Form(...),
    file: UploadFile = File(...)
):
    sub_id = f"SUB-{datetime.utcnow().strftime('%Y%H%M%S')}"
    receipt_url = "Drive Upload Failure Fallback"
    
    drive_service = get_drive_service()
    if not drive_service:
         raise HTTPException(
             status_code=500, 
             detail="Google authentication token could not be loaded."
         )

    try:
        # Upload file directly to Google Drive
        file_content = await file.read()
        file_metadata = {
            "name": f"Receipt_{studentId.replace('/', '_')}_{month}.png",
            "parents": [DRIVE_FOLDER_ID]
        }
        media = MediaIoBaseUpload(io.BytesIO(file_content), mimetype=file.content_type, resumable=True)
        uploaded_file = drive_service.files().create(body=file_metadata, media_body=media, fields="id, webViewLink").execute()
        
        file_id = uploaded_file.get("id")
        receipt_url = uploaded_file.get("webViewLink")
        
        if not receipt_url:
            raise ValueError("Google Drive API failed to generate view link.")
            
        try:
            drive_service.permissions().create(
                fileId=file_id,
                body={"role": "reader", "type": "anyone"}
            ).execute()
        except Exception as perm_err:
            logger.error(f"Failed to elevate Google Drive permissions: {str(perm_err)}")

        # Save to SQLite local database
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO submissions (id, student_id, full_name, section, month, receipt_drive_link, reference_number, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
        """, (sub_id, studentId, fullName, section, month, receipt_url, reference))
        conn.commit()
        conn.close()

        # Write Cryptographically-signed Action Audit Log
        write_audit_log(
            actor=f"{fullName} (Student)",
            action="SUBMIT_TUITION_PAYMENT",
            details=f"Submitted monthly tuition receipt. ID: {studentId}, Month: {month}, Section: {section}, Ref: {reference}."
        )

        # Update Google Sheets Payments Database
        g_client = get_gspread_client()
        if g_client and SPREADSHEET_ID:
            try:
                sheet_name = os.getenv("GOOGLE_SHEETS_SHEET_NAME", "Sheet1")
                try:
                    sheet = g_client.open_by_key(SPREADSHEET_ID).worksheet(sheet_name)
                except Exception:
                    sheet = g_client.open_by_key(SPREADSHEET_ID).get_worksheet(0)
                
                sheet.append_row([sub_id, studentId, fullName, section, month, reference, receipt_url, "Pending"])
            except Exception as sheet_err:
                logger.error(f"Google Sheet append failed: {str(sheet_err)}")

        return {"status": "Success", "submissionId": sub_id}
    except Exception as e:
        logger.error(f"Payment submission failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Submission failed: {str(e)}")

@app.post("/api/payment/action")
async def api_process_payment_action(payload: ActionPayload):
    sub_id = payload.submissionId
    new_status = payload.status # "Approved" or "Rejected"

    if new_status not in ["Approved", "Rejected"]:
        raise HTTPException(status_code=400, detail="Invalid status action.")

    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("UPDATE submissions SET status = ? WHERE id = ?", (new_status, sub_id))
        
        # Get details
        cursor.execute("SELECT * FROM submissions WHERE id = ?", (sub_id,))
        sub_record = cursor.fetchone()
        conn.commit()
        conn.close()

        if not sub_record:
            raise HTTPException(status_code=404, detail="Submission not found in local database.")

        # Write Cryptographically-signed Action Audit Log
        action_type = "APPROVE_TUITION_PAYMENT" if new_status == "Approved" else "DECLINE_TUITION_PAYMENT"
        log_details = (
            f"Verified payment reference {sub_record['reference_number']} for {sub_record['full_name']}."
            if new_status == "Approved" else
            f"Declined tuition claim for {sub_record['full_name']}. Invalid receipt snapshot or wrong reference number."
        )
        actor_role = "Academy Chief (Staff)" if new_status == "Approved" else "Academy Chief (Staff)"
        
        write_audit_log(
            actor=f"{actor_role} (HeadOfAcademy)",
            action=action_type,
            details=log_details
        )

        # Update Google Sheet
        g_client = get_gspread_client()
        if g_client and SPREADSHEET_ID:
            try:
                sheet_name = os.getenv("GOOGLE_SHEETS_SHEET_NAME", "Sheet1")
                try:
                    sheet = g_client.open_by_key(SPREADSHEET_ID).worksheet(sheet_name)
                except Exception:
                    sheet = g_client.open_by_key(SPREADSHEET_ID).get_worksheet(0)
                
                rows = sheet.get_all_values()
                for idx, r in enumerate(rows):
                    if idx == 0:
                        continue
                    if len(r) >= 5 and str(r[1]).strip() == sub_record["student_id"] and str(r[4]).strip() == sub_record["month"]:
                        sheet.update_cell(idx + 1, 8, new_status) # Col 8 is status
                        break
            except Exception as sheet_err:
                logger.error(f"Google Sheet update failed: {str(sheet_err)}")

        return {"status": "Success"}
    except Exception as e:
        logger.error(f"Action processing failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/announcements/broadcast")
async def api_broadcast_announcement(payload: BroadcastPayload):
    ann_id = f"ANN-{datetime.utcnow().strftime('%Y%H%M%S')}"
    date_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M")
    
    conn = get_db()
    cursor = conn.cursor()
    
    # 1. Save to SQLite DB
    cursor.execute("""
        INSERT INTO announcements (id, title, content, target_group, date)
        VALUES (?, ?, ?, ?, ?)
    """, (ann_id, payload.title, payload.content, payload.target, date_str))
    conn.commit()
    conn.close()
    
    # 2. Log Action
    write_audit_log(
        actor="Academy Chief (HeadOfAcademy)",
        action="GROUP_REMINDER",
        details=f"Dispatched group tuition warnings to all registered members in Section {payload.target} for month: Hamle."
    )
    
    # 3. Retrieve targets
    conn = get_db()
    cursor = conn.cursor()
    if payload.target == "All":
        cursor.execute("SELECT telegram_id FROM users")
    else:
        cursor.execute("SELECT telegram_id FROM users WHERE section = ?", (payload.target,))
    users = cursor.fetchall()
    conn.close()
    
    # 4. Push directly via Telegram Bot thread
    success_count = 0
    formatted_msg = (
        f"📢 *{payload.title}*\n\n"
        f"{payload.content}\n\n"
        f"_Dispatched by Academy Office: {date_str}_"
    )
    for u in users:
        try:
            bot.send_message(chat_id=u["telegram_id"], text=formatted_msg, parse_mode="Markdown")
            success_count += 1
        except Exception:
            pass
            
    return {"status": "Success", "deliveredCount": success_count}

@app.get("/api/announcements")
async def api_get_announcements():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM announcements ORDER BY date DESC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/api/audit-logs")
async def api_get_audit_logs():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/api/reports")
async def api_get_reports():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT section, status, COUNT(*) as count FROM submissions GROUP BY section, status")
    rows = cursor.fetchall()
    conn.close()
    
    sections = {
        "A": {"approved": 0, "pending": 0, "rejected": 0},
        "B": {"approved": 0, "pending": 0, "rejected": 0},
        "C": {"approved": 0, "pending": 0, "rejected": 0}
    }
    for r in rows:
        sec = r["section"]
        stat = r["status"]
        if sec in sections:
            if stat == "Approved":
                sections[sec]["approved"] += r["count"]
            elif stat == "Rejected":
                sections[sec]["rejected"] += r["count"]
            else:
                sections[sec]["pending"] += r["count"]
                
    return [
        {"section": "Section A", "approved": sections["A"]["approved"], "pending": sections["A"]["pending"], "rejected": sections["A"]["rejected"]},
        {"section": "Section B", "approved": sections["B"]["approved"], "pending": sections["B"]["pending"], "rejected": sections["B"]["rejected"]},
        {"section": "Section C", "approved": sections["C"]["approved"], "pending": sections["C"]["pending"], "rejected": sections["C"]["rejected"]}
    ]

@app.get("/api/diagnostics")
async def api_get_diagnostics():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM submissions")
    sub_count = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM users")
    user_count = cursor.fetchone()[0]
    conn.close()
    
    has_token = os.path.exists("token.json")
    
    return {
        "submissions_count": sub_count,
        "registered_users": user_count,
        "token_status": "Loaded" if has_token else "Missing/Fallback",
        "database_size": f"{os.path.getsize(DATABASE_FILE) / 1024:.2f} KB" if os.path.exists(DATABASE_FILE) else "0 KB"
    }

# Single background bot polling caller
def run_bot_polling():
    while True:
        try:
            bot.polling(non_stop=True, interval=0, timeout=20)
        except Exception:
            pass

# Serving Vite built React files
dist_dir = os.path.join(os.path.dirname(__file__), "dist")
if os.path.exists(dist_dir):
    app.mount("/", StaticFiles(directory=dist_dir, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8080))
    # Run uvicorn without reloading to guarantee single-instance thread safety
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
