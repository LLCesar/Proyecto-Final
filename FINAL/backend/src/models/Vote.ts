import mongoose, { Document, Schema } from 'mongoose';

export interface IVote extends Document {
  userId: mongoose.Types.ObjectId;
  campaignId: mongoose.Types.ObjectId;
  candidateId: mongoose.Types.ObjectId;
  votedAt: Date;
}

const voteSchema = new Schema<IVote>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  campaignId: {
    type: Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  candidateId: {
    type: Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },
  votedAt: {
    type: Date,
    default: Date.now
  }
});

// Índice compuesto para evitar votos duplicados por usuario en la misma campaña
voteSchema.index({ userId: 1, campaignId: 1, candidateId: 1 });

export const Vote = mongoose.model<IVote>('Vote', voteSchema);