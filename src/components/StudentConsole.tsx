import React, { useState, useMemo } from 'react';
import { MapPin, CheckCircle, TrendingUp, CreditCard } from 'lucide-react';
import { useTelegram } from './TelegramContainer';
import { Student, Track, Problem, Exercise, ForumPost, MusicItem, PaymentSubmission, Announcement } from '../types';

interface StudentConsoleProps {
  students: Student[];
  currentStudentName: string;
  tracks: Track[];
  problems: Problem[];
  exercises: Exercise[];
  forumPosts: ForumPost[];
  musicItems: MusicItem[];
  announcements?: Announcement[];
  pendingPayments?: PaymentSubmission[];
  onAddForumPost: (post: Omit<ForumPost, 'id' | 'date' | 'upvotes' | 'comments'>) => void;
  onAddForumComment: (postId: string, content: string) => void;
  onUpvotePost: (postId: string) => void;
  onStudentSubmitExercise: (studentId: string, exerciseId: string) => void;
  onStudentSubmitPaymentSubmission?: (submission: PaymentSubmission) => void;
  onAddAuditLog?: (log: Omit<any, 'id' | 'timestamp' | 'hash'>) => void;
}

export const StudentConsole: React.FC<StudentConsoleProps> = ({
  students,
  currentStudentName
}) => {
  const { triggerHaptic, showNativeAlert } = useTelegram();
  const [simulatedCheckInDone, setSimulatedCheckInDone] = useState(false);

  const student = useMemo(() => {
    return students.find(s => currentStudentName.toLowerCase().includes(s.name.toLowerCase().split(' ')[0])) || students[0];
  }, [students, currentStudentName]);

  const handleCheckIn = () => {
    triggerHaptic('heavy');
    setSimulatedCheckInDone(true);
    showNativeAlert(`📍 Geofenced check-in verified!`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-black/10 p-3.5 rounded-2xl border border-white/5 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/35 flex items-center justify-center text-blue-400 font-bold text-lg font-mono">
          {student?.name?.charAt(0) || 'U'}
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">{student?.name || 'User'}</h4>
          <span className="inline-block px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-[9px] font-bold font-mono">{student?.groupName || 'No Group'}</span>
        </div>
      </div>

      <div className="bg-black/10 p-3.5 rounded-2xl border border-white/5 space-y-2.5">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-blue-400" /> Geofenced Self Check-In</span>
        {simulatedCheckInDone ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl text-center flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-400">
            <CheckCircle className="w-4 h-4" /> Today's Attendance Verified!
          </div>
        ) : (
          <button onClick={handleCheckIn} className="w-full py-2 bg-blue-600 text-white font-bold text-xs rounded-xl transition">Simulate GPS Check-In</button>
        )}
      </div>
    </div>
  );
};
