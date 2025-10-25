import mongoose, { Document, Schema } from 'mongoose';

export interface ICampaign extends Document {
  title: string;
  description: string;
  votesPerCampaign: number;
  status: 'enabled' | 'disabled' | 'finished';
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const campaignSchema = new Schema<ICampaign>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  votesPerCampaign: {
    type: Number,
    required: true,
    default: 1,
    min: 1
  },
  status: {
    type: String,
    enum: ['enabled', 'disabled', 'finished'],
    default: 'disabled'
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Actualizar updatedAt antes de guardar
campaignSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export const Campaign = mongoose.model<ICampaign>('Campaign', campaignSchema);
