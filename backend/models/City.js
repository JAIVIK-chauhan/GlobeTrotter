const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    default: 'Sightseeing',
  },
  estimatedCost: {
    type: Number,
    default: 0,
  },
  duration: {
    type: String,
    default: '2 hours',
  },
  image: {
    type: String,
    default: '',
  },
});

const citySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    region: {
      type: String,
      default: 'Global',
    },
    costIndex: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    popularity: {
      type: Number,
      default: 80,
    },
    image: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    activities: [activitySchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('City', citySchema);
