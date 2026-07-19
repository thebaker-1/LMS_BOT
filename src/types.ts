export type UserRole = 'Student' | 'HeadOfEducation' | 'HeadOfAcademy' | 'Admin';
export type AttendanceStatus = 'present' | 'excused' | 'absent' | 'late' | 'none';
export type AttendanceType = 'checkin' | 'checkout';

export interface AttendanceRecord {
  date: string;
  status: AttendanceStatus;
  type: AttendanceType;
  sessionName: string;
  taker?: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  groupName: string;
  telegramUid: string;
  solvedProblems: number;
  minutesSpent: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Pending Approval';
  attendanceHistory: AttendanceRecord[];
}

export interface Session {
  id: string;
  name: string;
  date: string;
  groupName: string;
  startTime: string;
  endTime: string;
  description: string;
  lecturer: string;
}

export interface GroupStats {
  groupName: string;
  presents: number;
  excused: number;
  absentees: number;
  lates: number;
  realAttendance: number;
  totalAttendance: number;
  exercisesSolved: number;
  actualSolves: number;
  expectedSolves: number;
  consistency: number;
  trackCompletion: number;
  contestRating: number;
  solvedInContests: number;
  submissionCount: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  role: string;
  details: string;
  ip: string;
  hash: string;
}

export interface Invite {
  id: string;
  email?: string;
  telegramUsername?: string;
  role: UserRole;
  isMass: boolean;
  dateCreated: string;
  status: 'Pending' | 'Registered';
}

export interface Track {
  id: string;
  name: string;
  description: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: string;
  dateAdded: string;
}

export interface Exercise {
  id: string;
  title: string;
  problemName: string;
  trackId: string;
  groupName: string;
  completedBy?: string[];
}

export interface ForumComment {
  id: string;
  author: string;
  authorRole: string;
  date: string;
  content: string;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  author: string;
  authorRole: string;
  date: string;
  upvotes: number;
  comments: ForumComment[];
}

export interface MusicItem {
  id: string;
  title: string;
  artist: string;
  lyrics: string;
  videoUrl: string;
  photoUrl: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tag: string;
  musicNumber: string;
}

export interface PaymentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  fullName: string;
  studentCardId: string;
  section: 'A' | 'B' | 'C';
  month: string;
  receiptPhotoName: string;
  receiptPhotoSize: string;
  submissionDate: string;
  status: 'Pending' | 'Approved' | 'Declined';
  driveLink: string;
  sheetRowIndex: number;
  referenceNumber: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  targetGroup: string;
  sender: string;
  date: string;
}

export interface MockLog {
  id: string;
  timestamp: string;
  apiName: string;
  args: string;
  level: 'info' | 'warn' | 'success';
}

export interface TelegramTheme {
  bg_color: string;
  text_color: string;
  hint_color: string;
  link_color: string;
  button_color: string;
  button_text_color: string;
  secondary_bg_color: string;
}
