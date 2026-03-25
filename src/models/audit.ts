import mongoose, { Schema, Document } from 'mongoose';

export interface IChange {
  field: string;
  oldValue: any;
  newValue: any;
}

export interface IAuditLog extends Document {
  userId: string;
  entityType: string; // 'Item' | 'Variant'
  entityId: string;
  action: string; // create|update|delete
  changes: IChange[];
  timestamp: Date;
}

const ChangeSchema = new Schema<IChange>({
  field: String,
  oldValue: Schema.Types.Mixed,
  newValue: Schema.Types.Mixed
}, { _id: false });

const AuditSchema = new Schema<IAuditLog>({
  userId: { type: String, required: true, index: true },
  entityType: { type: String, required: true, index: true },
  entityId: { type: String, required: true, index: true },
  action: { type: String, required: true },
  changes: { type: [ChangeSchema], default: [] },
  timestamp: { type: Date, default: () => new Date(), index: true }
});

// compound index to help query for grouping: by user + entity + time window
AuditSchema.index({ userId: 1, entityId: 1, timestamp: 1 });

export default mongoose.model<IAuditLog>('AuditLog', AuditSchema);
