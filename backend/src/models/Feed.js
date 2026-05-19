import mongoose from 'mongoose';

const feedSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    coachName: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['motivation', 'technique', 'mindset', 'general'],
      default: 'general',
    },
  },
  { timestamps: true }
);

feedSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Feed = mongoose.model('Feed', feedSchema);
