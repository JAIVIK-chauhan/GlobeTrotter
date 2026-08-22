import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  startDate: Date,
  endDate: Date,
  coverImage: { type: String, default: '' },
  budget: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },
  visibility: { type: String, enum: ['private', 'public'], default: 'private' },
  stops: [{
    city: { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    order: { type: Number, required: true },
    activities: [{
      activity: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', required: true },
      date: { type: Date, required: true },
      startTime: { type: String, required: true },
      duration: { type: Number, required: true, min: 0.25 },
      cost: { type: Number, default: 0, min: 0 },
      notes: { type: String, default: '' },
      order: { type: Number, required: true }
    }]
  }]
}, { timestamps: true });

export default mongoose.model('Trip', tripSchema);
