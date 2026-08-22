import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  Users,
  Search,
  Copy,
  Calendar,
  MapPin,
  DollarSign,
  Sparkles,
  ArrowRight,
  Globe,
  Share2,
  CheckCircle,
  Lock,
  LogIn,
  Star,
  MessageSquare,
  PlusCircle,
  Tag,
  Send,
} from 'lucide-react';

const Community = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('itineraries');
  const [trips, setTrips] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [copyingId, setCopyingId] = useState(null);
  const [copiedTripMessage, setCopiedTripMessage] = useState('');

  // Review Form State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    destinationName: '',
    rating: 5,
    title: '',
    content: '',
    category: 'Travel Suggestion',
  });
  const [postingReview, setPostingReview] = useState(false);

  useEffect(() => {
    fetchCommunityData();
  }, [search, destinationFilter, activeTab]);

  const fetchCommunityData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'itineraries') {
        const params = {};
        if (search) params.search = search;
        if (destinationFilter) params.destination = destinationFilter;
        const { data } = await api.get('/trips/public', { params });
        setTrips(data);
      } else {
        const params = {};
        if (search) params.search = search;
        const { data } = await api.get('/community/reviews', { params });
        setReviews(data);
      }
    } catch (err) {
      console.error('Error fetching community data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTrip = async (tripId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setCopyingId(tripId);
      const { data } = await api.post(`/trips/copy/${tripId}`, { userId: user._id });
      setCopiedTripMessage(`Successfully copied trip! Redirecting to builder...`);
      setTimeout(() => {
        navigate(`/builder/${data._id}`);
      }, 1500);
    } catch (err) {
      console.error('Copy trip error:', err);
    } finally {
      setCopyingId(null);
    }
  };

  const handlePostReview = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setPostingReview(true);
      await api.post('/community/reviews', reviewForm);
      setReviewForm({
        destinationName: '',
        rating: 5,
        title: '',
        content: '',
        category: 'Travel Suggestion',
      });
      setShowReviewModal(false);
      fetchCommunityData();
    } catch (err) {
      console.error('Error posting review:', err);
    } finally {
      setPostingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2 border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Screen 10: Community, Reviews & Travel Suggestions</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Community Travel Hub</h1>
            <p className="text-sm text-slate-400 mt-1">
              Explore public trip plans, read place reviews, and discover traveler suggestions worldwide.
            </p>
          </div>

          {!user && (
            <div className="flex items-center space-x-3 bg-amber-500/10 border border-amber-500/30 p-3 rounded-2xl text-xs text-amber-300">
              <Lock className="w-4 h-4 shrink-0" />
              <div>
                <span>Read-Only Guest Mode. </span>
                <Link to="/login" className="font-bold underline text-white hover:text-amber-200">
                  Sign in to post or copy trips
                </Link>
              </div>
            </div>
          )}
        </div>

        {copiedTripMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{copiedTripMessage}</span>
          </div>
        )}

        {/* Tab Controls & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-800 pt-4">
          <div className="flex items-center space-x-2 text-xs font-bold bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveTab('itineraries')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all ${
                activeTab === 'itineraries'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Public Shared Itineraries</span>
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all ${
                activeTab === 'reviews'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Reviews & Place Suggestions</span>
            </button>
          </div>

          {activeTab === 'reviews' && (
            <button
              onClick={() => {
                if (!user) navigate('/login');
                else setShowReviewModal(true);
              }}
              className="gradient-button text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 shadow-md shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Write Suggestion / Review</span>
            </button>
          )}
        </div>

        {/* Search Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-indigo-400 absolute left-4 top-3.5" />
            <input
              type="text"
              placeholder={activeTab === 'itineraries' ? "Search public trip titles or keywords..." : "Search destination, review titles..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {activeTab === 'itineraries' && (
            <div className="relative">
              <MapPin className="w-5 h-5 text-emerald-400 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Filter by city stop (e.g. Paris, Goa, Delhi)..."
                value={destinationFilter}
                onChange={(e) => setDestinationFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Tab 1: Public Shared Itineraries Grid */}
      {activeTab === 'itineraries' && (
        <>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 bg-slate-900/60 rounded-3xl animate-pulse border border-slate-800"></div>
              ))}
            </div>
          ) : trips.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => {
                const author = trip.userId || {};
                const authorName = author.firstName ? `${author.firstName} ${author.lastName || ''}` : 'Community Member';
                const authorAvatar = author.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80';

                return (
                  <div
                    key={trip._id}
                    className="glass-card rounded-3xl overflow-hidden border border-slate-800 flex flex-col justify-between"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img src={trip.coverImage} alt={trip.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

                      <div className="absolute top-3 left-3 flex items-center space-x-2 p-1 px-2.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700">
                        <img src={authorAvatar} alt={authorName} className="w-5 h-5 rounded-full object-cover" />
                        <span className="text-[11px] font-semibold text-slate-200">{authorName}</span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3">
                        <h3 className="font-bold text-lg text-white line-clamp-1">{trip.name}</h3>
                        <p className="text-xs text-slate-300 flex items-center space-x-1 mt-0.5">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          <span>
                            {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{trip.description}</p>

                      <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-300">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center space-x-1 text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Stops Included</span>
                          </span>
                          <span className="font-semibold text-white">
                            {trip.stops ? trip.stops.length : 0} Cities
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="flex items-center space-x-1 text-slate-400">
                            <DollarSign className="w-3.5 h-3.5 text-purple-400" />
                            <span>Planned Budget</span>
                          </span>
                          <span className="font-bold text-emerald-400">${trip.budget || 0}</span>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center space-x-2">
                        <Link
                          to={`/itinerary/${trip._id}`}
                          className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 transition-colors"
                        >
                          <span>Read Plan</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>

                        {user ? (
                          <button
                            onClick={() => handleCopyTrip(trip._id)}
                            disabled={copyingId === trip._id}
                            className="flex-1 gradient-button text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1 shadow-md"
                          >
                            {copyingId === trip._id ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Trip</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <Link
                            to="/login"
                            className="flex-1 bg-slate-900 hover:bg-slate-800 text-indigo-400 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1 border border-slate-800"
                            title="Sign in to copy trip"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>Login to Copy</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center glass-panel rounded-3xl space-y-3">
              <Users className="w-12 h-12 text-slate-500 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Public Trips Found</h3>
              <p className="text-xs text-slate-400">Be the first to publish a public itinerary to the community!</p>
            </div>
          )}
        </>
      )}

      {/* Tab 2: Travel Reviews & Suggestions */}
      {activeTab === 'reviews' && (
        <>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((n) => (
                <div key={n} className="h-48 bg-slate-900/60 rounded-3xl animate-pulse border border-slate-800"></div>
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reviews.map((rev) => (
                <div key={rev._id} className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img src={rev.authorImage} alt={rev.authorName} className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/30" />
                      <div>
                        <h4 className="font-bold text-sm text-white">{rev.authorName}</h4>
                        <p className="text-[11px] text-slate-400 flex items-center space-x-1">
                          <MapPin className="w-3 h-3 text-indigo-400" />
                          <span>{rev.destinationName}</span>
                        </p>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-300 border border-purple-500/20">
                      {rev.category}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center space-x-1 mb-1">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <h3 className="font-bold text-base text-white">{rev.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed mt-1">{rev.content}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 flex justify-between">
                    <span>Posted on {new Date(rev.createdAt).toLocaleDateString()}</span>
                    <span className="text-indigo-400 font-semibold">Verified Traveler</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center glass-panel rounded-3xl space-y-3">
              <MessageSquare className="w-12 h-12 text-slate-500 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Reviews or Suggestions Found</h3>
              <p className="text-xs text-slate-400">Share your travel experiences and place tips with the community!</p>
            </div>
          )}
        </>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl max-w-md w-full space-y-4 border border-slate-700">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-purple-400" />
              <span>Write Travel Suggestion / Review</span>
            </h3>

            <form onSubmit={handlePostReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Destination Name</label>
                <input
                  type="text"
                  placeholder="e.g. Paris, France or Goa Beaches"
                  required
                  value={reviewForm.destinationName}
                  onChange={(e) => setReviewForm({ ...reviewForm, destinationName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Type</label>
                  <select
                    value={reviewForm.category}
                    onChange={(e) => setReviewForm({ ...reviewForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs"
                  >
                    <option value="Travel Suggestion">Travel Suggestion</option>
                    <option value="Place Tip">Place Tip</option>
                    <option value="Review">Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Rating</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs"
                  >
                    <option value={5}>5 Stars (Exceptional)</option>
                    <option value={4}>4 Stars (Great)</option>
                    <option value={3}>3 Stars (Average)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Title</label>
                <input
                  type="text"
                  placeholder="Summary headline..."
                  required
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Content Details</label>
                <textarea
                  rows="3"
                  placeholder="Share secret spots, best visiting hours, budget tips..."
                  required
                  value={reviewForm.content}
                  onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="w-1/2 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postingReview}
                  className="w-1/2 py-2 gradient-button text-white text-xs font-semibold rounded-xl flex items-center justify-center space-x-1"
                >
                  {postingReview ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Post Suggestion</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Community;
