// models/EventLog.js
import mongoose from 'mongoose';

const EventLogSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true }, // dedup key — a repeated delivery is ingested only once
    eventType: { type: String, required: true },
    sourceModule: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    occurredAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: false, updatedAt: false } }
);

EventLogSchema.index({ eventType: 1, occurredAt: -1 });
EventLogSchema.index({ sourceModule: 1, occurredAt: -1 });

export default mongoose.models.EventLog || mongoose.model('EventLog', EventLogSchema);
