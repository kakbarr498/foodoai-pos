import mongoose, { Schema, Document } from 'mongoose';

export interface IFeed extends Document {
  userId: string;
  entityId: string;
  entityType: string;
  actions: string[];
  summaryFields: string[];
  count: number;
  earliest: Date;
  latest: Date;
}

const FeedSchema = new Schema<IFeed>({
  userId: { type: String, required: true, index: true },
  entityId: { type: String, required: true, index: true },
  entityType: { type: String, required: true },
  actions: { type: [String], default: [] },
  summaryFields: { type: [String], default: [] },
  count: { type: Number, default: 0 },
  earliest: { type: Date, default: Date.now },
  latest: { type: Date, default: Date.now }
}, { timestamps: true });

FeedSchema.index({ entityId: 1, latest: -1 });

export default mongoose.model<IFeed>('Feed', FeedSchema);
