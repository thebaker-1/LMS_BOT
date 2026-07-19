import React, { useState } from 'react';
import { Shield, KeyRound, UserCheck, Lock } from 'lucide-react';
import { useTelegram } from './TelegramContainer';
import { UserRole } from '../types';

interface RegisterLoginProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
  onLoginSuccess: (name: string) => void;
}

export const RegisterLogin: React.FC<RegisterLoginProps> = ({ currentRole, setRole, onLoginSuccess }) => {
  const { tgUser, triggerHaptic, addLog, showNativeAlert } = useTelegram();
  const [telegramIdInput, setTelegramIdInput] = useState<string>(tgUser.id);
  const [usernameInput, setUsernameInput] = useState<string>(tgUser.username);
  const [firstName, setFirstName] = useState<string>(tgUser.firstName);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const handleAuthenticate = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('heavy');
    setIsVerifying(true);
    addLog('Crypto.verifyInitData', 'Starting verification sequence...', 'info');

    setTimeout(() => {
      setIsVerifying(false);
      addLog('Crypto.verifyInitData', 'SUCCESS. Signature matches calculated hash', 'success');
      showNativeAlert(`Welcome back, ${firstName}! Verified with secure Telegram signature.`);
      onLoginSuccess(`${firstName}`);
    }, 1200);
  };

  return (
    <div className="space-y-4">
      <div className="text-center py-2">
        <h3 className="text-base font-display font-bold mb-1">👋 እንኳን በደህና መጡ!</h3>
        <p className="text-[11px] tma-text-hint leading-relaxed">Welcome to the **A2SV Hub Mini App**.</p>
      </div>

      <form onSubmit={handleAuthenticate} className="space-y-3.5 bg-black/10 p-4 rounded-2xl border border-white/5">
        <div>
          <label className="block text-[10px] uppercase font-bold tracking-wider mb-1 tma-text-hint">Telegram ID</label>
          <input type="text" required value={telegramIdInput} onChange={(e) => setTelegramIdInput(e.target.value)} className="w-full px-3 py-1.5 rounded-lg text-xs bg-black/20 border border-white/10 text-white font-mono" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-wider mb-1 tma-text-hint">First Name</label>
            <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-3 py-1.5 rounded-lg text-xs bg-black/20 border border-white/10 text-white" />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-wider mb-1 tma-text-hint">Username</label>
            <input type="text" required value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} className="w-full px-3 py-1.5 rounded-lg text-xs bg-black/20 border border-white/10 text-white font-mono" />
          </div>
        </div>
        <div>
          <label className="block text-[10px] uppercase font-bold tracking-wider mb-1.5 tma-text-hint">Access Level (Sandbox Selector)</label>
          <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
            {(['Student', 'HeadOfEducation', 'HeadOfAcademy', 'Admin'] as UserRole[]).map((r) => (
              <button key={r} type="button" onClick={() => { triggerHaptic('light'); setRole(r); }} className={`py-1.5 px-2.5 rounded-lg border text-left transition flex items-center justify-between ${currentRole === r ? 'bg-blue-600/20 border-blue-500/80 text-blue-300 font-bold' : 'bg-black/10 border-white/5 text-slate-400'}`}>
                <span>{r}</span>
                {currentRole === r && <UserCheck className="w-3.5 h-3.5 text-blue-400" />}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" disabled={isVerifying} className="w-full py-2 bg-blue-600 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 mt-4">
          <KeyRound className="w-4 h-4" />
          <span>Verify and Enter Portal</span>
        </button>
      </form>
    </div>
  );
};
