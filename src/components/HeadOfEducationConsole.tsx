import React, { useState, useMemo } from 'react';
import { Check, Search, RefreshCw } from 'lucide-react';
import { useTelegram } from './TelegramContainer';
import { Student, Session, Track, Problem, Exercise, MusicItem, AttendanceStatus, AttendanceType } from '../types';

interface HeadOfEducationConsoleProps {
  students: Student[];
  sessions: Session[];
  tracks: Track[];
  problems: Problem[];
  exercises: Exercise[];
  musicItems: MusicItem[];
  onAddSession: (session: Omit<Session, 'id'>) => void;
  onAddExercise: (exercise: Omit<Exercise, 'id'>) => void;
  onAddProblem: (problem: Omit<Problem, 'id' | 'dateAdded'>) => void;
  onAddMusic: (music: Omit<MusicItem, 'id'>) => void;
  onSaveAttendance: (attendanceData: { studentId: string; status: AttendanceStatus }[], sessionName: string, type: AttendanceType, dateOverride?: string) => void;
}

export const HeadOfEducationConsole: React.FC<HeadOfEducationConsoleProps> = ({
  students,
  onSaveAttendance
}) => {
  const { triggerHaptic, showNativeAlert } = useTelegram();
  const [attendanceGroup] = useState<string>('Group Alpha');
  const [attendanceType] = useState<AttendanceType>('checkin');
  const [customSessionName, setCustomSessionName] = useState('Daily Training Class');
  const [attendanceMarks, setAttendanceMarks] = useState<Record<string, AttendanceStatus>>({});

  const activeGroupStudents = useMemo(() => {
    return students.filter(s => s.groupName === attendanceGroup);
  }, [students, attendanceGroup]);

  React.useEffect(() => {
    const initialMarks: Record<string, AttendanceStatus> = {};
    activeGroupStudents.forEach(s => { initialMarks[s.id] = 'present'; });
    setAttendanceMarks(initialMarks);
  }, [activeGroupStudents]);

  const handleMarkChange = (studentId: string, status: AttendanceStatus) => {
    triggerHaptic('light');
    setAttendanceMarks(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSubmitAttendance = () => {
    triggerHaptic('heavy');
    const payload = Object.entries(attendanceMarks).map(([studentId, status]) => ({ studentId, status }));
    onSaveAttendance(payload, customSessionName, attendanceType);
    showNativeAlert(`✅ Attendance logged for ${attendanceGroup}!`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-blue-600/10 border border-blue-500/20 p-3.5 rounded-2xl">
        <span className="text-[9.5px] uppercase font-bold tracking-wider text-blue-400 font-mono block">🎓 Attendance Desk</span>
        <input type="text" value={customSessionName} onChange={(e) => setCustomSessionName(e.target.value)} className="w-full text-xs px-3 py-1.5 mt-2 rounded-xl bg-black/30 border border-white/10 text-white" />
      </div>

      <div className="space-y-1.5 max-h-64 overflow-y-auto">
        {activeGroupStudents.map(stud => {
          const currentMark = attendanceMarks[stud.id] || 'present';
          return (
            <div key={stud.id} className="p-3 bg-black/15 rounded-2xl border border-white/5 flex items-center justify-between text-xs">
              <h5 className="font-bold text-white">{stud.name}</h5>
              <div className="flex gap-1">
                <button onClick={() => handleMarkChange(stud.id, 'present')} className={`p-1.5 rounded-lg border text-[10px] ${currentMark === 'present' ? 'bg-emerald-600 text-white' : 'border-white/5'}`}>P</button>
                <button onClick={() => handleMarkChange(stud.id, 'absent')} className={`p-1.5 rounded-lg border text-[10px] ${currentMark === 'absent' ? 'bg-rose-600 text-white' : 'border-white/5'}`}>A</button>
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={handleSubmitAttendance} className="w-full py-2.5 bg-emerald-600 text-white font-bold text-xs uppercase rounded-xl flex items-center justify-center gap-2">
        <Check className="w-3.5 h-3.5" />
        <span>Save Attendance</span>
      </button>
    </div>
  );
};
