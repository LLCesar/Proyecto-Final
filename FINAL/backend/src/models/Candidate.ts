import mongoose, { Document, Schema } from 'mongoose';
export interface ICandidate extends Document {
  name: string;
  position: string;
  biography: string;
  photoUrl?: string;
  campaignId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const candidateSchema = new Schema<ICandidate>({
  name: {
    type: String,
    required: true,
    trim: true
  },
  position: {
    type: String,
    required: true,
    trim: true
  },
  biography: {
    type: String,
    required: true
  },
  photoUrl: {
    type: String,
    default: ''
  },
  campaignId: {
    type: Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const Candidate = mongoose.model<ICandidate>('Candidate', candidateSchema);
