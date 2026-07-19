import { Student, Session, GroupStats, AuditLog, Invite, Track, Problem, Exercise, ForumPost, MusicItem } from '../types';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'stud_1',
    name: 'Abebe Kebede',
    email: 'abebe@a2sv.org',
    groupName: 'Group Alpha',
    telegramUid: '728394103',
    solvedProblems: 1,
    minutesSpent: 45,
    paymentStatus: 'Unpaid',
    attendanceHistory: [
      { date: '2026-07-15', status: 'present', type: 'checkin', sessionName: 'Daily Begena Practice' }
    ]
  }
];

export const INITIAL_SESSIONS: Session[] = [
  {
    id: 'sess_1',
    name: 'Introduction to Strings',
    date: '2026-07-15',
    groupName: 'Group Alpha',
    startTime: '08:30 AM',
    endTime: '11:30 AM',
    description: 'First lecture on Begena history and tuning.',
    lecturer: 'Kenenisa'
  }
];

export const INITIAL_GROUP_STATS: GroupStats[] = [
  {
    groupName: 'Group Alpha',
    presents: 10,
    excused: 1,
    absentees: 2,
    lates: 0,
    realAttendance: 85,
    totalAttendance: 90,
    exercisesSolved: 12,
    actualSolves: 45,
    expectedSolves: 50,
    consistency: 80,
    trackCompletion: 70,
    contestRating: 1420,
    solvedInContests: 65,
    submissionCount: 150
  },
  {
    groupName: 'Group Beta',
    presents: 8,
    excused: 2,
    absentees: 1,
    lates: 1,
    realAttendance: 80,
    totalAttendance: 85,
    exercisesSolved: 10,
    actualSolves: 40,
    expectedSolves: 50,
    consistency: 75,
    trackCompletion: 60,
    contestRating: 1350,
    solvedInContests: 55,
    submissionCount: 120
  },
  {
    groupName: 'Group Gamma',
    presents: 9,
    excused: 0,
    absentees: 3,
    lates: 0,
    realAttendance: 75,
    totalAttendance: 75,
    exercisesSolved: 8,
    actualSolves: 35,
    expectedSolves: 50,
    consistency: 70,
    trackCompletion: 50,
    contestRating: 1280,
    solvedInContests: 45,
    submissionCount: 100
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_1',
    timestamp: '2026-07-15T10:00:00Z',
    actor: 'System',
    action: 'BOOT',
    role: 'Admin',
    details: 'System initial bootstrap checks complete.',
    ip: '127.0.0.1',
    hash: 'ab12cd34ef56'
  }
];

export const INITIAL_BOT_COMMANDS = [];
export const INITIAL_INVITES: Invite[] = [];
export const INITIAL_TRACKS: Track[] = [
  { id: 'track_1', name: 'Traditional Begena Harmonics', description: 'Mastering traditional tuning, modes, and vocal accompaniment.' }
];
export const INITIAL_PROBLEMS: Problem[] = [];
export const INITIAL_EXERCISES: Exercise[] = [
  { id: 'ex_1', title: 'Meskerem Chants', problemName: 'Traditional Melodic Piece 1', trackId: 'track_1', groupName: 'All', completedBy: [] }
];
export const INITIAL_FORUM_POSTS: ForumPost[] = [];
export const INITIAL_MUSIC_ITEMS: MusicItem[] = [
  {
    id: 'mus_1',
    title: 'Hidar Praise Chants',
    artist: 'Traditional Masters',
    lyrics: 'Melodic tuning in focus mode.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    photoUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100',
    difficulty: 'Medium',
    tag: 'Begena Focus',
    musicNumber: '001/A'
  }
];

export const QUOTES_OF_THE_DAY = [
  { quote: 'የበገና ዜማዎችን መስማት መንፈስን ያረጋጋል። Practice daily to unlock melodic muscle memory.', author: 'A2SV Academy' }
];
