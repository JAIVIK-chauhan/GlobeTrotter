import mongoose from 'mongoose';

const citySchema = new mongoose.Schema({
  name: { type: String, required: true },
  country: { type: String, required: true },
  region: { type: String, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  costIndex: { type: Number, default: 50 },
  popularity: { type: Number, default: 50 }
}, { timestamps: true });

export default mongoose.model('City', citySchema);
