import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: mongoose.Schema.Types.ObjectId, ref: 'City', required: true, index: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  duration: { type: Number, default: 2 },
  estimatedCost: { type: Number, default: 0 },
  rating: { type: Number, min: 0, max: 5, default: 4.5 }
}, { timestamps: true });

export default mongoose.model('Activity', activitySchema);
