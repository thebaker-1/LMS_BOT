import React, { useState } from 'react';
import { Mail, Check } from 'lucide-react';
import { useTelegram } from './TelegramContainer';
import { Student, GroupStats, AuditLog, Invite, UserRole, PaymentSubmission, Announcement } from '../types';

interface HeadOfAcademyConsoleProps {
  students: Student[];
  groupStats: GroupStats[];
  auditLogs: AuditLog[];
  invites: Invite[];
  pendingPayments: PaymentSubmission[];
  announcements: Announcement[];
  onAddInvite: (invite: Omit<Invite, 'id' | 'dateCreated' | 'status'>) => void;
  onUpdateStudentRoleAndGroup: (studentId: string, role: UserRole, group: string) => void;
  onAddAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp' | 'hash'>) => void;
  onApprovePaymentSubmission: (submissionId: string, verifierName: string) => void;
  onDeclinePaymentSubmission: (submissionId: string, verifierName: string) => void;
  onAddAnnouncement: (ann: Omit<Announcement, 'id' | 'date'>) => void;
  onUpdateStudentPaymentStatusDirectly: (studentId: string, status: 'Paid' | 'Unpaid' | 'Pending Approval') => void;
}

export const HeadOfAcademyConsole: React.FC<HeadOfAcademyConsoleProps> = ({
  invites,
  onAddInvite
}) => {
  const { triggerHaptic, showNativeAlert } = useTelegram();
  const [inviteEmails, setInviteEmails] = useState('');

  const handleSubmitInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmails.trim()) return;
    triggerHaptic('heavy');
    onAddInvite({
      email: inviteEmails,
      role: 'Student',
      isMass: false
    });
    showNativeAlert(`✉️ Dispatched Authorization Invite code!`);
    setInviteEmails('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmitInvite} className="bg-black/10 p-4 rounded-2xl border border-white/5 space-y-3">
        <h4 className="text-xs font-bold text-white flex items-center gap-1.5"><Mail className="w-4 h-4 text-blue-400" /> Create Invitation Token</h4>
        <input type="text" value={inviteEmails} onChange={(e) => setInviteEmails(e.target.value)} placeholder="Email address" className="w-full text-xs px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-white" />
        <button type="submit" className="w-full py-2 bg-blue-600 text-white font-bold text-xs uppercase rounded-xl">Create invite</button>
      </form>
    </div>
  );
};
