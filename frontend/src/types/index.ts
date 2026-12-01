export interface User {
  id: string;
  name: string;
  email: string;
  targetExam: string;
  streak: number;
  studyHours: number;
  token?: string;
}

export interface Question {
  _id: string;
  text: string;
  options: string[];
  correctAnswer: number; // 0-indexed
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
  examCategory?: string; // 'TNPSC Group 1' | 'TNPSC Group 2' | 'TNPSC Group 4' | 'SSC CGL' | 'Banking' | 'RRB NTPC' | 'UPSC Prelims'
  isRepeated?: boolean;
  repeatCount?: number;
  pyqDetails?: string; // e.g. "TNPSC Gr 4 2019, 2022" or "SSC CGL 2018, 2021, 2023"
}

export interface ExamCategoryConfig {
  id: string;
  name: string;
  code: string;
  badge: string;
  description: string;
  totalQuestions: number;
  durationMinutes: number;
  markingScheme: string;
  color: string;
  accentBg: string;
  availableQuestionsCount?: number;
}

export interface AnswerDetail {
  questionId: string;
  selectedAnswer: number;
  timeSpent: number; // seconds
  isCorrect: boolean;
}

export interface TestRecord {
  _id: string;
  userId: string;
  testType: 'mock' | 'practice';
  subject?: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  averageSpeed: number; // seconds/question
  answers: AnswerDetail[];
  takenAt: string;
}

export interface Resource {
  _id: string;
  title: string;
  subject: string;
  topic: string;
  type: 'note' | 'pyq';
  content: string;
  fileUrl?: string;
  year?: number;
  createdAt: string;
}

export interface SubjectAnalytics {
  subject: string;
  accuracy: number;
  averageSpeed: number;
  totalQuestions: number;
}

export interface TopicAnalytics {
  topic: string;
  subject: string;
  accuracy: number;
  averageSpeed: number;
  totalQuestions: number;
}

export interface TrendPoint {
  date: string;
  score: number;
  accuracy: number;
  speed: number;
}

export interface AnalyticsData {
  totalTests: number;
  totalQuestionsSolved: number;
  correctQuestionsSolved: number;
  averageAccuracy: number;
  averageSpeed: number;
  totalStudyHours: number;
  streak: number;
  subjectWise: SubjectAnalytics[];
  topicWise: TopicAnalytics[];
  trends: TrendPoint[];
  recommendations: string[];
}
