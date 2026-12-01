import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  targetExam: string;
  streak: number;
  lastActive: Date;
  studyHours: number;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  targetExam: { type: String, default: 'General Aptitude' },
  streak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  studyHours: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);
