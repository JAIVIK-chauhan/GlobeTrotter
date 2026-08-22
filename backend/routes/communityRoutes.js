const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/community/reviews
// @desc    Get all community reviews & travel suggestions
// @access  Public
router.get('/reviews', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { destinationName: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const reviews = await Review.find(query).sort({ createdAt: -1 });

    // Seed sample reviews if database is empty
    if (reviews.length === 0 && !search && (!category || category === 'All')) {
      const sampleReviews = [
        {
          userId: req.user ? req.user._id : '6a895e9dcb71b3537839e80b',
          authorName: 'Alex Morgan',
          authorImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          destinationName: 'Paris, France',
          rating: 5,
          title: 'Must-visit Louvre morning strategy!',
          content: 'Book the 9:00 AM slot at Richelieu entrance to beat 90% of tourist crowds and view Mona Lisa comfortably.',
          category: 'Place Tip',
        },
        {
          userId: req.user ? req.user._id : '6a895e9dcb71b3537839e80b',
          authorName: 'Sophie Bennett',
          authorImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
          destinationName: 'Goa, India',
          rating: 5,
          title: 'Best sunset spot in Fontainhas Latin Quarter',
          content: 'Walk around 5:30 PM through the colorful Portuguese colonial streets and enjoy fresh pastries at Confeitaria 31 De Janeiro.',
          category: 'Travel Suggestion',
        },
      ];
      const inserted = await Review.insertMany(sampleReviews);
      return res.json(inserted);
    }

    res.json(reviews);
  } catch (error) {
    console.error('Fetch community reviews error:', error);
    res.status(500).json({ message: 'Server error fetching community reviews', error: error.message });
  }
});

// @route   POST /api/community/reviews
// @desc    Post a new travel review or suggestion
// @access  Private
router.post('/reviews', protect, async (req, res) => {
  try {
    const { destinationName, rating, title, content, category } = req.body;

    if (!destinationName || !title || !content) {
      return res.status(400).json({ message: 'Destination name, title, and content are required' });
    }

    const newReview = await Review.create({
      userId: req.user._id,
      authorName: `${req.user.firstName} ${req.user.lastName}`,
      authorImage: req.user.profileImage,
      destinationName,
      rating: rating || 5,
      title,
      content,
      category: category || 'Travel Suggestion',
    });

    res.status(201).json(newReview);
  } catch (error) {
    console.error('Post review error:', error);
    res.status(500).json({ message: 'Server error posting review', error: error.message });
  }
});

module.exports = router;
