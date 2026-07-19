import React, { useState, useMemo } from 'react';
import { Quote, BarChart2, Table as TableIcon, BookOpen, Clock, Trophy } from 'lucide-react';
import { useTelegram } from './TelegramContainer';
import { GroupStats, Student } from '../types';
import { QUOTES_OF_THE_DAY } from '../utils/mockData';

interface DashboardProps {
  groupStats: GroupStats[];
  students: Student[];
}

export const Dashboard: React.FC<DashboardProps> = ({ groupStats, students }) => {
  const { triggerHaptic, addLog } = useTelegram();
  const [selectedGroups, setSelectedGroups] = useState<string[]>(['Group Alpha']);
  const [viewFormat, setViewFormat] = useState<'Graph' | 'Table'>('Graph');
  const [quoteIndex] = useState(0);

  const metrics = useMemo(() => {
    const activeStudents = students.filter(s => selectedGroups.includes(s.groupName));
    const totalProblems = activeStudents.reduce((acc, s) => acc + s.solvedProblems, 0);
    const totalMinutes = activeStudents.reduce((acc, s) => acc + s.minutesSpent, 0);
    return { totalProblems, totalMinutes, averageRating: 1400 };
  }, [selectedGroups, students]);

  return (
    <div className="space-y-4">
      <div className="bg-[#8c6239]/10 border border-[#8c6239]/20 p-3.5 rounded-2xl relative overflow-hidden">
        <span className="text-[9px] uppercase font-bold text-[#8c6239] tracking-widest block font-mono">💭 Quote of the Day</span>
        <p className="text-xs italic leading-relaxed text-slate-300 font-sans mt-1">"{QUOTES_OF_THE_DAY[quoteIndex].quote}"</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-black/10 p-2.5 rounded-xl border border-white/5 text-center">
          <BookOpen className="w-4 h-4 text-blue-400 mx-auto" />
          <span className="text-sm font-bold text-white font-mono mt-1 block">{metrics.totalProblems}</span>
          <span className="text-[8px] text-slate-500 block">Exercises Done</span>
        </div>
        <div className="bg-black/10 p-2.5 rounded-xl border border-white/5 text-center">
          <Clock className="w-4 h-4 text-pink-400 mx-auto" />
          <span className="text-sm font-bold text-white font-mono mt-1 block">{metrics.totalMinutes}m</span>
          <span className="text-[8px] text-slate-500 block">Spent Studying</span>
        </div>
        <div className="bg-black/10 p-2.5 rounded-xl border border-white/5 text-center">
          <Trophy className="w-4 h-4 text-amber-400 mx-auto" />
          <span className="text-sm font-bold text-white font-mono mt-1 block">{metrics.averageRating}</span>
          <span className="text-[8px] text-slate-500 block">XP score</span>
        </div>
      </div>
    </div>
  );
};
