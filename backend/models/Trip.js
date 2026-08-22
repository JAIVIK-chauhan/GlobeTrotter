const mongoose = require('mongoose');

const itineraryActivitySchema = new mongoose.Schema({
  activityId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  name: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
  },
  time: {
    type: String,
    default: '10:00 AM',
  },
  cost: {
    type: Number,
    default: 0,
  },
  notes: {
    type: String,
    default: '',
  },
});

const stopSchema = new mongoose.Schema({
  city: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'City',
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  stopOrder: {
    type: Number,
    required: true,
  },
  budget: {
    type: Number,
    default: 0,
  },
  activities: [itineraryActivitySchema],
});

const expenseSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['transport', 'accommodation', 'food', 'activity', 'other'],
    default: 'other',
  },
  description: {
    type: String,
    default: '',
  },
  amount: {
    type: Number,
    required: true,
  },
  expenseDate: {
    type: Date,
    default: Date.now,
  },
});

const tripSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    budget: {
      type: Number,
      default: 0,
    },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
    },
    status: {
      type: String,
      enum: ['ongoing', 'upcoming', 'completed'],
      default: 'upcoming',
    },
    stops: [stopSchema],
    expenses: [expenseSchema],
    isPublic: {
      type: Boolean,
      default: true,
    },
    shareCode: {
      type: String,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Trip', tripSchema);
