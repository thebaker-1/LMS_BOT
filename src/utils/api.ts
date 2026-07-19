const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export interface UserSession {
  telegramId: string;
  username: string;
  firstName: string;
  role: 'Student' | 'HeadOfEducation' | 'HeadOfAcademy' | 'Admin';
  groupName: string;
  studentId: string;
}

export const authenticateWithTelegramInitData = async (initData: string): Promise<UserSession> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ initData }),
    });
    
    if (!response.ok) {
      throw new Error("HMAC Server Validation failed");
    }
    
    const data = await response.json();
    return data.user;
  } catch (err) {
    console.error("Auth sync error:", err);
    throw err;
  }
};

export const fetchSyncedStudentsData = async (): Promise<any[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/students`);
    if (!response.ok) {
      throw new Error("Failed to load students roster from SQLite cache");
    }
    return await response.json();
  } catch (err) {
    console.error("Roster query error:", err);
    throw err;
  }
};
