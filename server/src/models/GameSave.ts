import mongoose, { Schema } from 'mongoose';

const gameSaveSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  guestId: { type: String, index: true },
  characterId: { type: String, required: true },
  characterName: { type: String, required: true },
  state: { type: Schema.Types.Mixed, required: true },
  emitted: { type: [Schema.Types.Mixed], default: [] },
  timeline: { type: [Schema.Types.Mixed], default: [] },
  label: { type: String, default: 'My Scranton story', maxlength: 80 },
  shareTokenHash: { type: String, index: true, select: false },
  archived: { type: Boolean, default: false }
}, { timestamps: true, optimisticConcurrency: true, minimize: false });
gameSaveSchema.index({ userId: 1, updatedAt: -1 });
gameSaveSchema.index({ guestId: 1, updatedAt: -1 });
export const GameSave = mongoose.model('GameSave', gameSaveSchema);
