import React, { useState } from 'react';
import { Send, Users, ClipboardList, ShieldCheck } from 'lucide-react';
import { useTelegram } from './TelegramContainer';
import { AuditLog, Student } from '../types';

interface AdminConsoleProps {
  students: Student[];
  auditLogs: AuditLog[];
  onAddAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp' | 'hash'>) => void;
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({ students, auditLogs, onAddAuditLog }) => {
  const { triggerHaptic, addLog, showNativeAlert } = useTelegram();
  const [announcementText, setAnnouncementText] = useState('');

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    triggerHaptic('heavy');
    onAddAuditLog({
      actor: 'Admin',
      action: 'BROADCAST_ANNOUNCEMENT',
      role: 'Admin',
      details: `Broadcasted: "${announcementText}"`,
      ip: '127.0.0.1'
    });
    showNativeAlert(`📢 Announcement broadcasted successfully!`);
    setAnnouncementText('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-black/10 p-3.5 rounded-2xl border border-white/5 space-y-2.5">
        <label className="block text-[10px] uppercase font-bold tracking-wider tma-text-hint flex items-center gap-1.5"><Send className="w-3.5 h-3.5 text-blue-400" /> Broadcast Update</label>
        <form onSubmit={handleBroadcast} className="flex gap-2">
          <input type="text" required value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} placeholder="Type announcement message..." className="flex-1 text-xs px-3 py-1.5 rounded-xl bg-black/20 border border-white/10 text-white" />
          <button type="submit" className="px-4 bg-blue-600 text-white rounded-xl text-[11px] font-bold">Send</button>
        </form>
      </div>

      <div className="space-y-2">
        <span className="block text-[10px] uppercase font-bold tracking-wider tma-text-hint flex items-center gap-1.5"><ClipboardList className="w-3.5 h-3.5 text-emerald-400" /> Audit Log</span>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {auditLogs.map((log) => (
            <div key={log.id} className="bg-black/20 p-2.5 rounded-xl border border-white/5 space-y-1 text-[10px] font-mono">
              <div className="flex justify-between"><span className="text-blue-400">{log.action}</span><span className="text-slate-500">{log.timestamp}</span></div>
              <p className="text-slate-300 font-sans">{log.details}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
