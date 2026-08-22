const express = require('express');
const router = express.Router();
const City = require('../models/City');
const User = require('../models/User');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

// @route   GET /api/cities
// @desc    Get all cities with search, filter, and sort capabilities
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, costIndex, region, category, sort } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (costIndex && costIndex !== 'All') {
      query.costIndex = costIndex;
    }

    if (region && region !== 'All') {
      query.region = region;
    }

    if (category && category !== 'All') {
      query['activities.category'] = { $regex: category, $options: 'i' };
    }

    let sortOptions = { popularity: -1 };
    if (sort === 'name') {
      sortOptions = { name: 1 };
    } else if (sort === 'popularity_asc') {
      sortOptions = { popularity: 1 };
    } else if (sort === 'cost_asc') {
      sortOptions = { costIndex: 1 };
    }

    const cities = await City.find(query).sort(sortOptions);
    res.json(cities);
  } catch (error) {
    console.error('Fetch cities error:', error);
    res.status(500).json({ message: 'Server error fetching cities', error: error.message });
  }
});

// @route   GET /api/cities/:id
// @desc    Get single city details by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const city = await City.findById(req.params.id);
    if (!city) {
      return res.status(404).json({ message: 'City not found' });
    }
    res.json(city);
  } catch (error) {
    console.error('Get city details error:', error);
    res.status(500).json({ message: 'Server error fetching city', error: error.message });
  }
});

// @route   POST /api/cities
// @desc    Create a new city destination
// @access  Private / Admin Only
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, country, region, costIndex, popularity, image, description, activities } = req.body;

    if (!name || !country) {
      return res.status(400).json({ message: 'City name and country are required' });
    }

    const cityExists = await City.findOne({ name, country });
    if (cityExists) {
      return res.status(400).json({ message: 'City already exists in database' });
    }

    const city = await City.create({
      name,
      country,
      region: region || 'Global',
      costIndex: costIndex || 'Medium',
      popularity: popularity || 80,
      image: image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
      description: description || '',
      activities: activities || [],
    });

    res.status(201).json(city);
  } catch (error) {
    console.error('Create city error:', error);
    res.status(500).json({ message: 'Server error creating city', error: error.message });
  }
});

// @route   POST /api/cities/:id/activities
// @desc    Add an activity to a city
// @access  Private / Admin Only
router.post('/:id/activities', protect, adminOnly, async (req, res) => {
  try {
    const city = await City.findById(req.params.id);
    if (!city) {
      return res.status(404).json({ message: 'City not found' });
    }

    const { name, description, category, estimatedCost, duration, image } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Activity name is required' });
    }

    const newActivity = {
      name,
      description: description || '',
      category: category || 'Sightseeing',
      estimatedCost: estimatedCost || 0,
      duration: duration || '2 hours',
      image: image || city.image,
    };

    city.activities.push(newActivity);
    await city.save();

    res.status(201).json(city);
  } catch (error) {
    console.error('Add activity error:', error);
    res.status(500).json({ message: 'Server error adding activity', error: error.message });
  }
});

// @route   POST /api/cities/:id/toggle-save
// @desc    Toggle saving a destination to user's saved list
// @access  Private
router.post('/:id/toggle-save', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const cityId = req.params.id;

    const cityExists = await City.findById(cityId);
    if (!cityExists) {
      return res.status(404).json({ message: 'City not found' });
    }

    const index = user.savedDestinations.indexOf(cityId);
    let isSaved = false;
    if (index > -1) {
      user.savedDestinations.splice(index, 1);
    } else {
      user.savedDestinations.push(cityId);
      isSaved = true;
    }

    await user.save();
    res.json({ isSaved, savedDestinations: user.savedDestinations });
  } catch (error) {
    console.error('Toggle save city error:', error);
    res.status(500).json({ message: 'Server error toggling saved destination', error: error.message });
  }
});

module.exports = router;
