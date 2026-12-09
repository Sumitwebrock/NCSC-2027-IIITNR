export type Role =
  | 'STUDENT'
  | 'MENTOR'
  | 'REG_DESK'
  | 'VOLUNTEER'
  | 'JUDGE'
  | 'HELPDESK'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  email?: string;
  phone?: string;
  stateId?: string;
  state?: State;
  lastLogin?: string;
  mustChangePassword?: boolean;
  studentProfile?: Student;
  permissions?: string[];
}

export interface State {
  id: string;
  code: string;
  name: string;
  mentorUserId?: string;
  mentor?: {
    id: string;
    username: string;
    fullName: string;
    phone?: string;
    email?: string;
  };
  totalStudents?: number;
  checkedInStudents?: number;
}

export interface Student {
  id: string;
  participantId: string;
  userId?: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  school: string;
  studentClass: string;
  stateId: string;
  state: State;
  guardianName: string;
  guardianPhone: string;
  tshirtSize: string;
  hostelBlock?: string;
  hostelRoom?: string;
  accommodation?: string;
  registrationStatus: 'PRE_REGISTERED' | 'PENDING' | 'REGISTERED';
  checkedInAt?: string | null;
  checkedInBy?: string | null;
  idIssued: boolean;
  qrToken: string;
  project?: Project;
}

export interface Project {
  id: string;
  studentId: string;
  student?: Student;
  title: string;
  category: string;
  guideTeacher: string;
  summary: string;
  problem: string;
  approach: string;
  method: string;
  findings: string;
  teamSize: number;
  panelId?: string;
  panel?: Panel;
  slotTime?: string;
  room?: string;
  status: string;
  attachments?: ProjectAttachment[];
  evaluations?: Evaluation[];
  result?: Result;
}

export interface ProjectAttachment {
  id: string;
  projectId: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
}

export interface Panel {
  id: string;
  name: string;
  category: string;
  room: string;
  projects?: Project[];
}

export interface Evaluation {
  id: string;
  projectId: string;
  judgeId: string;
  scoresJson: string;
  totalScore: number;
  remarks?: string;
  status: 'DRAFT' | 'SUBMITTED' | 'LOCKED' | 'CORRECTION_REQUESTED';
  submittedAt?: string;
}

export interface Result {
  id: string;
  projectId: string;
  finalScore: number;
  rank?: number;
  grade?: string;
  approvedBy: string;
  publishedAt?: string;
}

export interface EventItem {
  id: string;
  title: string;
  type: 'WORKSHOP' | 'TALK' | 'VISIT';
  description: string;
  resourcePerson: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  seats: number;
  registrationCloses: string;
  openTo: string;
  allowWaitlist: boolean;
  status: string;
  registeredCount: number;
  waitlistCount: number;
  seatsLeft: number;
  isFull: boolean;
  myRegistrationStatus?: 'REGISTERED' | 'WAITLISTED' | 'ATTENDED' | null;
}

export interface Ticket {
  id: string;
  category: string;
  subject: string;
  description: string;
  priority: 'P1_CRITICAL' | 'P2_HIGH' | 'P3_NORMAL' | 'P4_LOW';
  status: 'OPEN' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  raisedById: string;
  raisedBy?: { id: string; username: string; fullName: string; role: string; phone?: string };
  studentId?: string;
  student?: Student;
  assignedToTeam: string;
  assigneeId?: string;
  assignee?: { id: string; username: string; fullName: string };
  escalatedTo?: string;
  createdAt: string;
  updatedAt: string;
  events?: TicketEvent[];
}

export interface TicketEvent {
  id: string;
  ticketId: string;
  userId: string;
  user: { id: string; username: string; fullName: string; role: string };
  action: string;
  message?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  authorId: string;
  author?: { fullName: string; role: string };
  audience: string;
  status: 'SCHEDULED' | 'LIVE' | 'EXPIRED';
  pinned: boolean;
  createdAt: string;
  _count?: { reads: number };
}

export interface ScheduleSession {
  id: string;
  day: number;
  date: string;
  startTime: string;
  endTime: string;
  session: string;
  venue: string;
  visibleTo: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId?: string;
  user?: { username: string; fullName: string };
  role: string;
  action: string;
  record: string;
  details: string;
  ipAddress?: string;
}
