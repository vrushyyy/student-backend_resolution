import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
  payload: string;
  createdAt?: Date;
}

const studentSchema = new Schema<IStudent>({
  payload: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Student = mongoose.model<IStudent>('Student', studentSchema);
export default Student;