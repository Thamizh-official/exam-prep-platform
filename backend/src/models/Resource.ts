import mongoose, { Schema, Document } from 'mongoose';

export interface IResource extends Document {
  title: string;
  subject: string;
  topic: string;
  type: 'note' | 'pyq';
  content: string; // Markdown content or description
  fileUrl?: string; // Simulated link to download/view PDF
  year?: number; // Used only if type is 'pyq'
  createdAt: Date;
}

const ResourceSchema: Schema = new Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true, index: true },
  topic: { type: String, required: true, index: true },
  type: { type: String, required: true, enum: ['note', 'pyq'], index: true },
  content: { type: String, required: true },
  fileUrl: { type: String },
  year: { type: Number },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IResource>('Resource', ResourceSchema);
