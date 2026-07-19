// Insert inside AppContent component in App.tsx

import { authenticateWithTelegramInitData, fetchSyncedStudentsData } from './utils/api';

// ... Inside AppContent component function:
useEffect(() => {
  // If running inside Telegram WebApp
  if (window.Telegram?.WebApp?.initData) {
    const initData = window.Telegram.WebApp.initData;
    authenticateWithTelegramInitData(initData)
      .then((session) => {
        setIsAuthenticated(true);
        setVerifiedName(session.firstName);
        setRole(session.role);
        
        // Load dynamically synced SQLite database records
        fetchSyncedStudentsData().then(data => {
          setStudents(data);
        });
      })
      .catch(() => {
        showNativeAlert("⚠️ Authentication signature mismatch. Local development sandbox loaded instead.");
      });
  }
}, []);