import React, { useState } from 'react';
import { MapPin, CheckCircle } from 'lucide-react';
import { useTelegram } from './TelegramContainer';
import { Student } from '../types';

interface StudentProfileProps {
  students: Student[];
  currentStudentName: string;
}

export const StudentProfile: React.FC<StudentProfileProps> = ({ students, currentStudentName }) => {
  const { triggerHaptic, showNativeAlert } = useTelegram();
  const [simulatedCheckInDone, setSimulatedCheckInDone] = useState(false);

  const student = students.find(s => 
    currentStudentName.toLowerCase().includes(s.name.toLowerCase().split(' ')[0])
  ) || students[0];

  const handleSimulatedCheckIn = () => {
    triggerHaptic('heavy');
    setSimulatedCheckInDone(true);
    showNativeAlert(`Geofenced check-in successful!`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-black/10 p-3.5 rounded-2xl border border-white/5 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/35 flex items-center justify-center text-blue-400 shrink-0 font-bold text-lg">
          {student.name.charAt(0)}
        </div>
        <div>
          <h4 className="text-sm font-bold text-white truncate">{student.name}</h4>
          <span className="inline-block mt-1 px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-[9px] font-bold font-mono">
            {student.groupName}
          </span>
        </div>
      </div>

      <div className="bg-black/10 p-3.5 rounded-2xl border border-white/5 space-y-2.5">
        {simulatedCheckInDone ? (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl text-center flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-400">
            <CheckCircle className="w-4 h-4" /> Today's Attendance Verified!
          </div>
        ) : (
          <button onClick={handleSimulatedCheckIn} className="w-full py-2 bg-blue-600 text-white font-bold text-xs rounded-xl">Simulate GPS Classroom Check-In</button>
        )}
      </div>
    </div>
  );
};
