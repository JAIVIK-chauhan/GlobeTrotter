import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import {
  Compass,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Globe,
  MapPin,
  Calendar,
  DollarSign,
  Users,
  Plane,
  ChevronDown,
  Star,
  ShieldCheck,
  Clock,
  UserPlus,
  LogIn,
} from 'lucide-react';

/* -------------------------------------------------------------------------
   Static fallback content — used until live API data resolves, and to pad
   out sections that need more items than the API currently returns.
------------------------------------------------------------------------- */
const FALLBACK_DESTINATIONS = [
  {
    _id: 'd1',
    name: 'Goa',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
    blurb: 'Tropical coastal paradise with golden beaches, Portuguese heritage churches, and vibrant nightlife.',
    price: '₹24,500',
  },
  {
    _id: 'd2',
    name: 'London',
    country: 'United Kingdom',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
    blurb: 'A global metropolis filled with iconic red buses, royal history, West End theatre, and world museums.',
    price: '₹31,000',
  },
  {
    _id: 'd3',
    name: 'Dubai',
    country: 'United Arab Emirates',
    image: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80',
    blurb: "Futuristic luxury hub featuring the world's tallest skyscraper, desert safaris, and mega malls.",
    price: '₹37,500',
  },
  {
    _id: 'd4',
    name: 'Jaipur',
    country: 'India',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
    blurb: 'The Pink City — hilltop forts, handicraft bazaars, and centuries of Rajputana grandeur.',
    price: '₹15,200',
  },
  {
    _id: 'd5',
    name: 'Kyoto',
    country: 'Japan',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    blurb: 'Bamboo groves, vermilion torii gates, and a thousand years of temples woven into daily life.',
    price: '₹58,900',
  },
];

const FEATURES = [
  {
    icon: Compass,
    title: 'Multi-City Itinerary Builder',
    body: 'Sequence destinations, stays, and activities into a single day-by-day plan that adapts as you go.',
    accent: 'from-amber-400/20 to-orange-500/10 text-amber-300 border-amber-400/30',
  },
  {
    icon: DollarSign,
    title: 'Real-Time Budget Tracking',
    body: 'Set a budget cap and watch it break down live across transport, stays, food, and experiences.',
    accent: 'from-emerald-400/20 to-teal-500/10 text-emerald-300 border-emerald-400/30',
  },
  {
    icon: Users,
    title: 'Community & Cloning',
    body: 'Publish your trip, browse plans from other travelers, and clone one straight into your dashboard.',
    accent: 'from-sky-400/20 to-indigo-500/10 text-sky-300 border-sky-400/30',
  },
];

const PROCESS = [
  { icon: MapPin, title: 'Pick a destination', body: 'Search cities by budget, season, or vibe.' },
  { icon: Calendar, title: 'Shape the days', body: 'Drag stops into a timeline that fits your pace.' },
  { icon: DollarSign, title: 'Track the spend', body: 'Log costs as you plan — no surprises later.' },
  { icon: Plane, title: 'Go', body: 'Share it, clone it, or just start packing.' },
];

const TESTIMONIALS = [
  {
    name: 'Ananya R.',
    trip: 'Goa → Jaipur, 9 days',
    quote: 'Planned a 3-city trip in an evening. The budget tracker alone saved us from blowing our flight money on day two.',
  },
  {
    name: 'Marcus T.',
    trip: 'London solo, 5 days',
    quote: 'Cloned a public itinerary from the community feed and tweaked it for one afternoon. Best travel planning I have done.',
  },
  {
    name: 'Priya K.',
    trip: 'Dubai family trip, 6 days',
    quote: 'Having every stop, cost, and note in one timeline meant zero arguments about "what are we doing today."',
  },
];

/* -------------------------------------------------------------------------
   Small reusable animated primitives
------------------------------------------------------------------------- */

// Counts up to `to` once the element scrolls into view.
const AnimatedCounter = ({ to, suffix = '', duration = 1.6 }) => {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - start) / (duration * 1000), 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.floor(eased * to));
            if (progress < 1) requestAnimationFrame(tick);
            else setValue(to);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [to, duration, started]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
};

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

/* -------------------------------------------------------------------------
   Landing Page
------------------------------------------------------------------------- */

const LandingPage = () => {
  const [publicTrips, setPublicTrips] = useState([]);
  const [cities, setCities] = useState([]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const heroRef = useRef(null);
  const trackRef = useRef(null);

  // Pointer-driven parallax for the floating hero badge
  const mvX = useMotionValue(0);
  const mvY = useMotionValue(0);
  const springX = useSpring(mvX, { stiffness: 120, damping: 20 });
  const springY = useSpring(mvY, { stiffness: 120, damping: 20 });

  // Scroll-driven hero image zoom/parallax
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroImgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.22]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const heroContentY = useTransform(scrollYProgress, [0, 0.7], [0, -60]);

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const [tripsRes, citiesRes] = await Promise.all([
          api.get('/trips/public'),
          api.get('/cities'),
        ]);
        setPublicTrips(tripsRes.data.slice(0, 3));
        setCities(citiesRes.data.slice(0, 8));
      } catch (err) {
        console.error('Error loading landing page data:', err);
      }
    };
    fetchLandingData();
  }, []);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    mvX.set(relX * 24);
    mvY.set(relY * 24);
  };

  const destinations = cities.length
    ? cities.map((c) => ({
        _id: c._id,
        name: c.name,
        country: c.country,
        image: c.image,
        blurb: c.description || 'A destination worth building a whole itinerary around.',
        price: c.budgetIndex ? `From ₹${c.budgetIndex}` : undefined,
      }))
    : FALLBACK_DESTINATIONS;

  const scrollTrack = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <div className="pb-16 overflow-x-clip">
      {/* ===================== HERO ===================== */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        className="relative rounded-b-[2.5rem] sm:rounded-b-[3rem] overflow-hidden min-h-[92vh] flex items-end"
      >
        {/* Background image with scroll-parallax + slow ken-burns */}
        <motion.div
          className="absolute inset-0"
          style={{ y: heroImgY, scale: heroImgScale }}
        >
          <img
            src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1920&q=80"
            alt=""
            className="w-full h-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/70 via-transparent to-transparent" />

        {/* Floating parallax badge */}
        <motion.div
          className="hidden md:flex absolute top-1/3 right-16 items-center gap-3 px-5 py-4 rounded-2xl glass-panel border border-white/10 shadow-2xl"
          style={{ x: springX, y: springY }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7 }}
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <Plane className="w-4 h-4 -rotate-45" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400">Next stop:</p>
            <p className="text-white font-semibold">everywhere</p>
          </div>
        </motion.div>

        <motion.div
          style={{ opacity: heroContentOpacity, y: heroContentY }}
          className="relative z-10 w-full px-6 sm:px-12 pb-16 sm:pb-20"
        >
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wide uppercase mb-6"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated travel, beautifully made</span>
            </motion.div>

            <h1 className="font-extrabold tracking-tight leading-[0.95] text-white">
              {['The world is waiting.'].map((line, li) => (
                <span key={li} className="block text-4xl sm:text-6xl lg:text-7xl overflow-hidden">
                  <motion.span
                    className="block"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
              <span className="block text-4xl sm:text-6xl lg:text-7xl overflow-hidden mt-1">
                <motion.span
                  className="block italic font-serif gradient-text"
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  Make it yours.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.6 }}
              className="mt-6 text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed"
            >
              Curated journeys, remarkable destinations, and memories designed with intention —
              not an itinerary template.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link to="/register">
                <motion.span
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 bg-white text-slate-950 px-7 py-3.5 rounded-full font-bold text-sm shadow-xl"
                >
                  <Compass className="w-4 h-4" />
                  Explore destinations
                </motion.span>
              </Link>
              <Link to="/create-trip">
                <motion.span
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 bg-white/10 border border-white/25 text-white px-7 py-3.5 rounded-full font-bold text-sm backdrop-blur-sm"
                >
                  Plan my trip
                  <ArrowRight className="w-4 h-4" />
                </motion.span>
              </Link>
            </motion.div>

            {/* Search widget */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.6 }}
              className="mt-10 glass-panel border border-white/10 rounded-2xl p-2 sm:p-3 flex flex-col sm:flex-row items-stretch gap-2 max-w-2xl shadow-2xl"
            >
              <div className="flex items-center gap-2 px-4 py-3 flex-1 min-w-0">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Destination</p>
                  <p className="text-sm text-white truncate">Where to?</p>
                </div>
              </div>
              <div className="hidden sm:block w-px bg-white/10" />
              <div className="flex items-center gap-2 px-4 py-3 flex-1 min-w-0">
                <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">When</p>
                  <p className="text-sm text-white truncate">Add dates</p>
                </div>
              </div>
              <div className="hidden sm:block w-px bg-white/10" />
              <div className="flex items-center gap-2 px-4 py-3 flex-1 min-w-0">
                <Users className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Travelers</p>
                  <p className="text-sm text-white truncate">Add guests</p>
                </div>
              </div>
              <Link to="/search" className="shrink-0">
                <motion.span
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center justify-center gradient-button text-white px-6 py-3.5 rounded-xl font-bold text-sm w-full h-full"
                >
                  Find trips
                </motion.span>
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-400 text-[11px] uppercase tracking-widest"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        >
          <span>Scroll to explore</span>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-28 mt-28">
        {/* ===================== STATS STRIP ===================== */}
        <section className="px-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {[
            { to: 50, suffix: 'K+', label: 'Travelers planning' },
            { to: 120, suffix: '+', label: 'Destinations covered' },
            { to: 4.9, suffix: '★', label: 'Average rating', decimals: true },
            { to: 18, suffix: 'K+', label: 'Trips shared publicly' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.6 }}
              custom={i}
              className="glass-card rounded-2xl border border-slate-800 p-5 sm:p-6 text-center"
            >
              <p className="text-2xl sm:text-4xl font-extrabold gradient-text">
                {stat.decimals ? (
                  <>4.9{stat.suffix}</>
                ) : (
                  <AnimatedCounter to={stat.to} suffix={stat.suffix} />
                )}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-1 uppercase tracking-wide">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===================== DESTINATIONS CAROUSEL ===================== */}
      <section className="space-y-6">
        <div className="flex items-end justify-between px-2">
          <div>
            <motion.p
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-2"
            >
              Made for curious people
            </motion.p>
            <motion.h2
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              custom={1}
              className="text-3xl sm:text-4xl font-extrabold text-white leading-tight"
            >
              Journeys worth
              <br className="hidden sm:block" /> remembering.
            </motion.h2>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <Link
              to="/search"
              className="text-sm text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
            >
              See all destinations
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={() => scrollTrack(-1)}
              className="w-10 h-10 rounded-full glass-card border border-slate-800 flex items-center justify-center hover:border-amber-400/40 transition-colors"
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-4 h-4 text-slate-300" />
            </button>
            <button
              onClick={() => scrollTrack(1)}
              className="w-10 h-10 rounded-full glass-card border border-slate-800 flex items-center justify-center hover:border-amber-400/40 transition-colors"
              aria-label="Scroll right"
            >
              <ArrowRight className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto pb-4 px-2 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {destinations.map((dest, i) => (
            <motion.div
              key={dest._id}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              custom={i % 4}
              className="group relative snap-start shrink-0 w-[78vw] sm:w-[340px] h-[420px] rounded-3xl overflow-hidden border border-slate-800"
            >
              <img
                src={dest.image}
                alt={dest.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent group-hover:from-slate-950/95 transition-all duration-500" />

              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-[11px] uppercase tracking-widest text-amber-400 font-bold mb-1">
                  {dest.country}
                </p>
                <h3 className="text-2xl font-extrabold text-white mb-2">{dest.name}</h3>
                <p className="text-xs text-slate-300 leading-relaxed max-h-0 opacity-0 group-hover:max-h-24 group-hover:opacity-100 transition-all duration-500 overflow-hidden">
                  {dest.blurb}
                </p>
                <div className="flex items-center justify-between mt-3">
                  {dest.price && (
                    <span className="text-sm font-bold text-white">{dest.price}</span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/90">
                    <ArrowRight className="w-3.5 h-3.5 -rotate-45 transition-transform group-hover:rotate-0" />
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===================== FEATURE PILLARS ===================== */}
      <section className="space-y-10 px-2">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="text-3xl font-extrabold text-white"
          >
            Why travelers choose Globe Trotter
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            custom={1}
            className="text-sm text-slate-400"
          >
            Everything you need for multi-city travel, organized in one seamless platform.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.4 }}
                custom={i}
                whileHover={{ y: -6 }}
                className="glass-card p-7 rounded-3xl border border-slate-800 space-y-4"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 3.4 + i * 0.4, ease: 'easeInOut' }}
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br border flex items-center justify-center ${f.accent}`}
                >
                  <Icon className="w-6 h-6" />
                </motion.div>
                <h3 className="text-xl font-bold text-white">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.body}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section className="px-2 space-y-10">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="text-3xl font-extrabold text-white text-center"
        >
          From idea to itinerary
        </motion.h2>

        <div className="relative">
          <div className="hidden md:block absolute top-8 left-0 right-0 h-px bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-transparent"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              style={{ transformOrigin: 'left' }}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative">
            {PROCESS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.5 }}
                  custom={i}
                  className="flex flex-col items-center text-center gap-3"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15, type: 'spring', stiffness: 260, damping: 18 }}
                    className="w-16 h-16 rounded-full bg-slate-900 border-2 border-amber-400/40 flex items-center justify-center text-amber-300 relative z-10"
                  >
                    <Icon className="w-6 h-6" />
                  </motion.div>
                  <h3 className="text-sm font-bold text-white">{step.title}</h3>
                  <p className="text-xs text-slate-400 max-w-[160px]">{step.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== TESTIMONIALS ===================== */}
      <section className="px-2">
        <div className="glass-panel border border-slate-800 rounded-3xl p-8 sm:p-12 max-w-3xl mx-auto text-center relative overflow-hidden">
          <div className="absolute -top-6 left-8 text-8xl font-serif text-amber-500/10 select-none">"</div>
          <div className="flex justify-center gap-1 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTestimonial}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-lg sm:text-xl text-slate-200 leading-relaxed font-medium">
                “{TESTIMONIALS[activeTestimonial].quote}”
              </p>
              <p className="mt-6 text-sm font-bold text-white">
                {TESTIMONIALS[activeTestimonial].name}
              </p>
              <p className="text-xs text-slate-400">{TESTIMONIALS[activeTestimonial].trip}</p>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-center gap-2 mt-8">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === activeTestimonial ? 'w-8 bg-amber-400' : 'w-1.5 bg-slate-700'
                }`}
                aria-label={`Show testimonial ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PUBLIC COMMUNITY PREVIEW ===================== */}
      {publicTrips.length > 0 && (
        <section className="space-y-6 px-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Users className="w-6 h-6 text-amber-400" />
                <span>Trips shared by the community</span>
              </h2>
              <p className="text-sm text-slate-400">Real itineraries you can clone into your own dashboard</p>
            </div>
            <Link to="/community" className="text-sm text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1">
              View full feed
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {publicTrips.map((trip, i) => (
              <motion.div
                key={trip._id}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                custom={i}
                whileHover={{ y: -4 }}
                className="glass-card rounded-2xl p-5 border border-slate-800 space-y-3"
              >
                <h3 className="font-bold text-lg text-white line-clamp-1">{trip.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{trip.description}</p>
                <div className="flex items-center justify-between pt-2 text-xs border-t border-slate-800">
                  <span className="text-slate-300 font-semibold">{trip.stops?.length || 0} Cities</span>
                  <span className="text-emerald-400 font-bold">${trip.budget || 0}</span>
                </div>
                <Link
                  to={`/itinerary/${trip._id}`}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  Read public plan
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ===================== CTA BANNER ===================== */}
      <section className="px-2">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="relative p-10 sm:p-16 rounded-[2.5rem] overflow-hidden text-center shadow-2xl"
        >
          <div
            className="absolute inset-0 animate-[gradientShift_8s_ease_infinite]"
            style={{
              background:
                'linear-gradient(120deg, rgba(99,102,241,0.5), rgba(217,119,6,0.35), rgba(168,85,247,0.4), rgba(99,102,241,0.5))',
              backgroundSize: '300% 300%',
            }}
          />
          <div className="absolute inset-0 bg-slate-950/60" />

          <div className="relative z-10 space-y-5">
            <div className="flex justify-center gap-2 text-xs font-semibold text-amber-300">
              <ShieldCheck className="w-4 h-4" /> No credit card required
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Start planning your next adventure
            </h2>
            <p className="text-sm text-slate-300 max-w-xl mx-auto">
              Join thousands of travelers using Globe Trotter for personalized, multi-city travel planning.
            </p>
            <div className="pt-2 flex justify-center flex-wrap gap-4">
              <Link to="/register">
                <motion.span
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 bg-white text-slate-950 px-8 py-3.5 rounded-full font-bold text-sm shadow-lg"
                >
                  <UserPlus className="w-4 h-4" />
                  Create free account
                </motion.span>
              </Link>
              <Link to="/login">
                <motion.span
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 bg-white/10 border border-white/25 text-white px-8 py-3.5 rounded-full font-bold text-sm backdrop-blur-sm"
                >
                  <LogIn className="w-4 h-4" />
                  Login now
                </motion.span>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
      </div>
    </div>
  );
};

export default LandingPage;
