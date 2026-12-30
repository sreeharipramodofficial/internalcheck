export type UserRole = 'student' | 'teacher';

export interface UserSession {
  name: string;
  role: UserRole;
  signedInAt: string;
}

export type SkillFocus =
  | 'Segregation of Duties'
  | 'Authorization'
  | 'Verification'
  | 'Documentation'
  | 'Fraud Prevention';

export interface VocabTerm {
  term: string;
  definition: string;
}

export interface StudyQuestion {
  id: string;
  prompt: string;
  skill: SkillFocus;
  options: [string, string, string, string];
  correctIndex: number;
  paragraphRef: number;
  explanation: string;
}

export type StationRole = 'start' | 'task' | 'decoy';

export type FloorTheme = 'bank' | 'office' | 'cash' | 'factory' | 'warehouse' | 'audit';

export interface WorldStation {
  id: string;
  label: string;
  shortRole: string;
  x: number; // percentage 12..88 inside 2D world arena
  y: number; // percentage 18..82 inside 2D world arena
  kind: StationRole;
  /** Exact step index required (0-indexed) for 'task' stations; ignored for 'decoy' */
  stepOrder?: number;
  /** Item label picked up or carried after visiting this station */
  givesItem?: string;
  /** Short action shown on the station after completion */
  stampText?: string;
  /** Educational feedback explaining why this desk was right or wrong (from the PDF syllabus!) */
  message: string;
  /** Visual icon key for rendering crisp 2D desk props */
  icon: 'desk' | 'stamp' | 'vault' | 'cashier' | 'truck' | 'ledger' | 'shield' | 'alert' | 'factory' | 'mail' | 'box' | 'audit';
}

export interface WorldMissionConfig {
  floorTheme: FloorTheme;
  startX: number;
  startY: number;
  startingItem: string;
  objectiveBanner: string;
  stations: WorldStation[];
  summaryText: string;
}

export interface StudyTopic {
  id: string;
  title: string;
  subject: string;
  unitLabel: string;
  pageRef: string;
  readMinutes: number;
  sourceNote: string;
  published: boolean;
  questTitle: string;
  questGoal: string;
  mission: WorldMissionConfig;
  passage: string[];
  vocabulary: VocabTerm[];
  questions: StudyQuestion[];
}

export interface QuestionAnswer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface CheckAttempt {
  id: string;
  studentName: string;
  topicId: string;
  topicTitle: string;
  subject: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  stars?: number;
  bestStreak: number;
  durationSeconds: number;
  completedAt: string;
  answers: QuestionAnswer[];
  questSummary?: string;
}

export interface AppState {
  topics: StudyTopic[];
  attempts: CheckAttempt[];
  roster: string[];
  studentAvatars?: Record<string, string>;
}

export type StudentTab = 'topics' | 'characters' | 'leaderboard' | 'history';
export type TeacherTab = 'overview' | 'topics' | 'leaderboard';
