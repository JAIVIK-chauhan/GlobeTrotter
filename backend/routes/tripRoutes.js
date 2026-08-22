const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Trip = require('../models/Trip');
const City = require('../models/City');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const generateShareCode = () => {
  return 'GT-' + crypto.randomBytes(4).toString('hex').toUpperCase();
};

// @route   GET /api/trips/user/:userId
// @desc    Get user's trips categorized or filtered by status
// @access  Public / Private
router.get('/user/:userId', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = { userId: req.params.userId };

    if (status && ['ongoing', 'upcoming', 'completed'].includes(status)) {
      query.status = status;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const trips = await Trip.find(query)
      .populate('stops.city')
      .sort({ startDate: 1 });

    // Grouping helper
    const ongoing = trips.filter((t) => t.status === 'ongoing');
    const upcoming = trips.filter((t) => t.status === 'upcoming');
    const completed = trips.filter((t) => t.status === 'completed');

    res.json({
      all: trips,
      ongoing,
      upcoming,
      completed,
    });
  } catch (error) {
    console.error('Fetch user trips error:', error);
    res.status(500).json({ message: 'Server error fetching user trips', error: error.message });
  }
});

// @route   GET /api/trips/public
// @desc    Get all public itineraries for Community feed
// @access  Public
router.get('/public', async (req, res) => {
  try {
    const { search, destination } = req.query;
    let query = { isPublic: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const trips = await Trip.find(query)
      .populate('userId', 'firstName lastName profileImage')
      .populate('stops.city')
      .sort({ createdAt: -1 });

    let filteredTrips = trips;
    if (destination) {
      filteredTrips = trips.filter((t) =>
        t.stops.some((s) => s.city && s.city.name.toLowerCase().includes(destination.toLowerCase()))
      );
    }

    res.json(filteredTrips);
  } catch (error) {
    console.error('Fetch public trips error:', error);
    res.status(500).json({ message: 'Server error fetching public trips', error: error.message });
  }
});

// @route   GET /api/trips/share/:shareCode
// @desc    Get trip details by unique share code
// @access  Public
router.get('/share/:shareCode', async (req, res) => {
  try {
    const trip = await Trip.findOne({ shareCode: req.params.shareCode })
      .populate('userId', 'firstName lastName profileImage')
      .populate('stops.city');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found for this share code' });
    }

    res.json(trip);
  } catch (error) {
    console.error('Share code fetch error:', error);
    res.status(500).json({ message: 'Server error fetching shared trip', error: error.message });
  }
});

// @route   GET /api/trips/detail/:tripId
// @desc    Fetch deep populated trip details and automated budget aggregations
// @access  Public
router.get('/detail/:tripId', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId)
      .populate('userId', 'firstName lastName profileImage email')
      .populate('stops.city');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Budget Calculations
    const totalExpenses = trip.expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

    let activitiesCost = 0;
    trip.stops.forEach((stop) => {
      stop.activities.forEach((act) => {
        activitiesCost += act.cost || 0;
      });
    });

    const expensesByCategory = {
      transport: 0,
      accommodation: 0,
      food: 0,
      activity: 0,
      other: 0,
    };

    trip.expenses.forEach((exp) => {
      if (expensesByCategory[exp.category] !== undefined) {
        expensesByCategory[exp.category] += exp.amount || 0;
      } else {
        expensesByCategory.other += exp.amount || 0;
      }
    });

    const grandTotalSpent = totalExpenses + activitiesCost;
    const remainingBudget = (trip.budget || 0) - grandTotalSpent;
    const isOverBudget = grandTotalSpent > (trip.budget || 0);

    res.json({
      trip,
      analytics: {
        totalBudget: trip.budget || 0,
        totalExpenses,
        activitiesCost,
        grandTotalSpent,
        remainingBudget,
        isOverBudget,
        expensesByCategory,
      },
    });
  } catch (error) {
    console.error('Fetch trip detail error:', error);
    res.status(500).json({ message: 'Server error fetching trip details', error: error.message });
  }
});

// @route   POST /api/trips
// @desc    Create a brand new trip document
// @access  Private / Public (fallback to body userId)
router.post('/', async (req, res) => {
  try {
    const { userId, name, description, startDate, endDate, budget, coverImage, isPublic, stops } = req.body;

    const targetUserId = req.user ? req.user._id : userId;
    if (!targetUserId) {
      return res.status(400).json({ message: 'User ID is required to create a trip' });
    }

    if (!name || !startDate || !endDate) {
      return res.status(400).json({ message: 'Trip name, start date, and end date are required' });
    }

    // Auto calculate status based on current date
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    let status = 'upcoming';
    if (now >= start && now <= end) {
      status = 'ongoing';
    } else if (now > end) {
      status = 'completed';
    }

    const shareCode = generateShareCode();

    const newTrip = await Trip.create({
      userId: targetUserId,
      name,
      description: description || '',
      startDate,
      endDate,
      budget: budget || 0,
      coverImage: coverImage || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
      status,
      isPublic: isPublic !== undefined ? isPublic : true,
      shareCode,
      stops: stops || [],
      expenses: [],
    });

    const populatedTrip = await Trip.findById(newTrip._id).populate('stops.city');
    res.status(201).json(populatedTrip);
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({ message: 'Server error creating trip', error: error.message });
  }
});

// @route   PUT /api/trips/:tripId
// @desc    Update trip metadata, stops, or itinerary items
// @access  Public / Private
router.put('/:tripId', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const { name, description, startDate, endDate, budget, coverImage, status, isPublic, stops, expenses } = req.body;

    if (name) trip.name = name;
    if (description !== undefined) trip.description = description;
    if (startDate) trip.startDate = startDate;
    if (endDate) trip.endDate = endDate;
    if (budget !== undefined) trip.budget = budget;
    if (coverImage) trip.coverImage = coverImage;
    if (status) trip.status = status;
    if (isPublic !== undefined) trip.isPublic = isPublic;
    if (stops) trip.stops = stops;
    if (expenses) trip.expenses = expenses;

    // Recalculate status if dates updated
    if (startDate || endDate) {
      const now = new Date();
      const start = new Date(trip.startDate);
      const end = new Date(trip.endDate);
      if (now >= start && now <= end) {
        trip.status = 'ongoing';
      } else if (now > end) {
        trip.status = 'completed';
      } else {
        trip.status = 'upcoming';
      }
    }

    const updatedTrip = await trip.save();
    const populated = await Trip.findById(updatedTrip._id).populate('stops.city');

    res.json(populated);
  } catch (error) {
    console.error('Update trip error:', error);
    res.status(500).json({ message: 'Server error updating trip', error: error.message });
  }
});

// @route   POST /api/trips/:tripId/expenses
// @desc    Add an expense item to trip
// @access  Public / Private
router.post('/:tripId/expenses', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const { category, description, amount, expenseDate } = req.body;
    if (!amount) {
      return res.status(400).json({ message: 'Expense amount is required' });
    }

    trip.expenses.push({
      category: category || 'other',
      description: description || '',
      amount: Number(amount),
      expenseDate: expenseDate || new Date(),
    });

    await trip.save();
    res.status(201).json(trip);
  } catch (error) {
    console.error('Add expense error:', error);
    res.status(500).json({ message: 'Server error adding expense', error: error.message });
  }
});

// @route   DELETE /api/trips/:tripId/expenses/:expenseId
// @desc    Delete an expense item from trip
// @access  Public / Private
router.delete('/:tripId/expenses/:expenseId', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    trip.expenses = trip.expenses.filter((e) => e._id.toString() !== req.params.expenseId);
    await trip.save();

    res.json(trip);
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({ message: 'Server error deleting expense', error: error.message });
  }
});

// @route   POST /api/trips/copy/:tripId
// @desc    Copy/clone a public trip for a user
// @access  Private / Public
router.post('/copy/:tripId', async (req, res) => {
  try {
    const { userId } = req.body;
    const targetUserId = req.user ? req.user._id : userId;

    if (!targetUserId) {
      return res.status(400).json({ message: 'User ID is required to copy a trip' });
    }

    const originalTrip = await Trip.findById(req.params.tripId);
    if (!originalTrip) {
      return res.status(404).json({ message: 'Original trip not found' });
    }

    const clonedTrip = await Trip.create({
      userId: targetUserId,
      name: `${originalTrip.name} (Copy)`,
      description: originalTrip.description,
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default 7 days from now
      budget: originalTrip.budget,
      coverImage: originalTrip.coverImage,
      status: 'upcoming',
      isPublic: true,
      shareCode: generateShareCode(),
      stops: originalTrip.stops.map((stop) => ({
        city: stop.city,
        startDate: new Date(),
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        stopOrder: stop.stopOrder,
        budget: stop.budget,
        activities: stop.activities.map((a) => ({
          activityId: a.activityId,
          name: a.name,
          time: a.time,
          cost: a.cost,
          notes: a.notes,
        })),
      })),
      expenses: [],
    });

    const populatedCloned = await Trip.findById(clonedTrip._id).populate('stops.city');
    res.status(201).json(populatedCloned);
  } catch (error) {
    console.error('Copy trip error:', error);
    res.status(500).json({ message: 'Server error cloning trip', error: error.message });
  }
});

// @route   DELETE /api/trips/:tripId
// @desc    Delete a trip
// @access  Public / Private
router.delete('/:tripId', async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    await Trip.findByIdAndDelete(req.params.tripId);
    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    console.error('Delete trip error:', error);
    res.status(500).json({ message: 'Server error deleting trip', error: error.message });
  }
});

module.exports = router;
