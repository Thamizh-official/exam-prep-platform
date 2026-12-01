import mongoose, { Schema, Document } from 'mongoose';

export interface IAnswerDetail {
  questionId: mongoose.Types.ObjectId;
  selectedAnswer: number;
  timeSpent: number; // in seconds
  isCorrect: boolean;
}

export interface ITestRecord extends Document {
  userId: mongoose.Types.ObjectId;
  testType: 'mock' | 'practice';
  subject?: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number; // percentage (0 - 100)
  averageSpeed: number; // in seconds per question
  answers: IAnswerDetail[];
  takenAt: Date;
}

const AnswerDetailSchema = new Schema({
  questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
  selectedAnswer: { type: Number, required: true },
  timeSpent: { type: Number, required: true },
  isCorrect: { type: Boolean, required: true }
}, { _id: false });

const TestRecordSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  testType: { type: String, required: true, enum: ['mock', 'practice'], index: true },
  subject: { type: String },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  correctAnswers: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  averageSpeed: { type: Number, required: true },
  answers: { type: [AnswerDetailSchema], required: true },
  takenAt: { type: Date, default: Date.now, index: true }
});

export default mongoose.model<ITestRecord>('TestRecord', TestRecordSchema);
