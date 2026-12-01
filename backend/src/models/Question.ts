import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  text: string;
  options: string[];
  correctAnswer: number; // 0-indexed
  subject: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
}

const QuestionSchema: Schema = new Schema({
  text: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswer: { type: Number, required: true },
  subject: { type: String, required: true, index: true },
  topic: { type: String, required: true, index: true },
  difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'], index: true },
  explanation: { type: String, required: true }
});

export default mongoose.model<IQuestion>('Question', QuestionSchema);
