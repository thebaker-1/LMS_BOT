
# oauth.py
import os
import json
from google_auth_oauthlib.flow import InstalledAppFlow

# Requested scopes for both Google Drive and Google Sheets access
SCOPES = [
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/spreadsheets'
]
CLIENT_SECRETS_FILE = 'configuration.json'

def generate_token():
    if not os.path.exists(CLIENT_SECRETS_FILE):
        print(f"Error: '{CLIENT_SECRETS_FILE}' not found!")
        print(f"Please make sure your Google Client Secret JSON file is renamed to '{CLIENT_SECRETS_FILE}' and placed in this folder.")
        return

    print("Starting local Google OAuth flow...")
    print("This flow requests access permissions for BOTH Google Drive and Google Sheets.")
    print("Follow the browser prompts to log into your Google Account and authorize access.")
    
    # Run the authentication flow
    flow = InstalledAppFlow.from_client_secrets_file(CLIENT_SECRETS_FILE, SCOPES)
    creds = flow.run_local_server(port=0, open_browser=True)
    
    # Convert token credentials to JSON string
    token_json_str = creds.to_json()
    
    print("\n" + "=" * 80)
    print("GOOGLE OAUTH AUTHENTICATION COMPLETED SUCCESSFULLY!")
    print("Copy the entire line below (excluding any wrapping quotes) and paste it into")
    print("your Render Dashboard environment variables as GOOGLE_OAUTH_TOKEN:\n")
    print(token_json_str)
    print("=" * 80 + "\n")
    
    # Write backup file to disk
    with open("token.json", "w") as f:
        f.write(token_json_str)
    print("Backup copy successfully saved to 'token.json'.")

if __name__ == "__main__":
    generate_token()
