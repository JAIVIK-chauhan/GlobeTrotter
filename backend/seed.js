const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const City = require('./models/City');
const Trip = require('./models/Trip');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/globetrotter';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await City.deleteMany({});
    await Trip.deleteMany({});

    console.log('Cleared existing database data.');

    // 1. Create Demo User
    const hashedPassword = await bcrypt.hash('password123', 10);
    const demoUser = await User.create({
      firstName: 'Alex',
      lastName: 'Morgan',
      email: 'demo@globetrotter.com',
      password: hashedPassword,
      phone: '+1-555-0199',
      city: 'San Francisco',
      country: 'USA',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      additionalInfo: 'Passionate globetrotter, photographer, and culture enthusiast.',
    });

    console.log(`Created Demo User: ${demoUser.email} (ID: ${demoUser._id})`);

    // 2. Core 10 Cities Seed Data
    const citiesData = [
      {
        name: 'Ahmedabad',
        country: 'India',
        region: 'Asia',
        costIndex: 'Low',
        popularity: 88,
        image: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=800&q=80',
        description: 'India\'s first UNESCO World Heritage City, famous for textile heritage, stunning stepwells, and street food.',
        activities: [
          {
            name: 'Sabarmati Ashram Visit',
            description: 'Explore the peaceful residence of Mahatma Gandhi along the Sabarmati riverbanks.',
            category: 'Culture',
            estimatedCost: 10,
            duration: '2 hours',
            image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Adalaj Stepwell Exploration',
            description: 'Marvel at 15th-century Solanki architecture and intricate stone carvings.',
            category: 'Architecture',
            estimatedCost: 15,
            duration: '1.5 hours',
            image: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Manek Chowk Night Food Tour',
            description: 'Sample famous Gujarati street delicacies in a bustling historic square.',
            category: 'Food',
            estimatedCost: 20,
            duration: '3 hours',
            image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Mumbai',
        country: 'India',
        region: 'Asia',
        costIndex: 'Medium',
        popularity: 94,
        image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80',
        description: 'The financial capital of India, city of dreams, Bollywood, colonial architecture, and Arabian Sea views.',
        activities: [
          {
            name: 'Gateway of India & Ferries',
            description: 'Iconic waterfront monument overlooking the Arabian sea.',
            category: 'Sightseeing',
            estimatedCost: 15,
            duration: '2 hours',
            image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Marine Drive Sunset Walk',
            description: 'Stroll along the Queen\'s Necklace coastline at twilight.',
            category: 'Leisure',
            estimatedCost: 0,
            duration: '1.5 hours',
            image: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Elephanta Caves Boat Excursion',
            description: 'UNESCO rock-cut cave temples dedicated to Lord Shiva.',
            category: 'History',
            estimatedCost: 35,
            duration: '4 hours',
            image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Delhi',
        country: 'India',
        region: 'Asia',
        costIndex: 'Medium',
        popularity: 92,
        image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
        description: 'The historic capital blending ancient Mughal monuments, vibrant bazaars, and modern metropolis.',
        activities: [
          {
            name: 'Red Fort & Old Delhi Heritage Walk',
            description: 'Explore Mughal splendor and historic Chandni Chowk spice markets.',
            category: 'History',
            estimatedCost: 25,
            duration: '3 hours',
            image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Qutub Minar Complex',
            description: 'Visit the world\'s tallest brick minaret surrounded by ancient ruins.',
            category: 'Architecture',
            estimatedCost: 20,
            duration: '2 hours',
            image: 'https://images.unsplash.com/photo-1592635196078-9fdc757f27f4?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Humayun\'s Tomb Gardens',
            description: 'Precursor to the Taj Mahal with stunning Persian garden layouts.',
            category: 'Culture',
            estimatedCost: 20,
            duration: '2 hours',
            image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Jaipur',
        country: 'India',
        region: 'Asia',
        costIndex: 'Low',
        popularity: 95,
        image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
        description: 'The Pink City of Rajasthan, famous for grand hilltop forts, royal palaces, and vibrant handicrafts.',
        activities: [
          {
            name: 'Amer Fort Elephant & Palace Tour',
            description: 'Majestic hilltop fort with Mirror Palace (Sheesh Mahal).',
            category: 'History',
            estimatedCost: 30,
            duration: '3.5 hours',
            image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Hawa Mahal & City Palace',
            description: 'Palace of Winds honeycomb windows and royal museum exhibits.',
            category: 'Sightseeing',
            estimatedCost: 25,
            duration: '3 hours',
            image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Goa',
        country: 'India',
        region: 'Asia',
        costIndex: 'Medium',
        popularity: 98,
        image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
        description: 'Tropical coastal paradise with golden beaches, Portuguese heritage churches, and vibrant nightlife.',
        activities: [
          {
            name: 'Baga & Calangute Water Sports',
            description: 'Parasailing, jet skiing, and banana boat rides on golden shores.',
            category: 'Adventure',
            estimatedCost: 50,
            duration: '3 hours',
            image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Fontainhas Latin Quarter Walk',
            description: 'Colorful Portuguese colonial villas and artisan bakeries in Panaji.',
            category: 'Culture',
            estimatedCost: 15,
            duration: '2 hours',
            image: 'https://images.unsplash.com/photo-1588096344356-78b14e3924f3?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Udaipur',
        country: 'India',
        region: 'Asia',
        costIndex: 'Medium',
        popularity: 93,
        image: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f1c?auto=format&fit=crop&w=800&q=80',
        description: 'The City of Lakes and Venice of the East, romantic royal palaces hovering over tranquil waters.',
        activities: [
          {
            name: 'Lake Pichola Sunset Boat Cruise',
            description: 'Scenic boat trip passing Jag Mandir and Lake Palace.',
            category: 'Romantic',
            estimatedCost: 40,
            duration: '1.5 hours',
            image: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f1c?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'City Palace Museum Tour',
            description: 'Sprawling palace complex with ornate balconies and crystal gallery.',
            category: 'History',
            estimatedCost: 25,
            duration: '3 hours',
            image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Bengaluru',
        country: 'India',
        region: 'Asia',
        costIndex: 'Medium',
        popularity: 87,
        image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80',
        description: 'Silicon Valley of India known for pleasant weather, lush gardens, craft microbreweries, and tech hubs.',
        activities: [
          {
            name: 'Lalbagh Botanical Garden Walk',
            description: 'Historic 240-acre botanical garden with famous Glass House.',
            category: 'Nature',
            estimatedCost: 10,
            duration: '2 hours',
            image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Bangalore Palace & Heritage Trail',
            description: 'Tudor-style royal mansion with vintage photography collections.',
            category: 'History',
            estimatedCost: 30,
            duration: '2.5 hours',
            image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Paris',
        country: 'France',
        region: 'Europe',
        costIndex: 'High',
        popularity: 99,
        image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
        description: 'The City of Light, world epicenter of art, fashion, gastronomy, and romantic landmarks.',
        activities: [
          {
            name: 'Eiffel Tower Summit Experience',
            description: 'Breathtaking panoramic views over Champ de Mars and Paris skyline.',
            category: 'Sightseeing',
            estimatedCost: 75,
            duration: '3 hours',
            image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Louvre Museum Masterpieces Tour',
            description: 'See Mona Lisa, Venus de Milo, and thousands of world art treasures.',
            category: 'Art',
            estimatedCost: 65,
            duration: '4 hours',
            image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Seine River Evening Dinner Cruise',
            description: 'Glide past illuminated monuments while tasting French wine.',
            category: 'Food',
            estimatedCost: 110,
            duration: '2.5 hours',
            image: 'https://images.unsplash.com/photo-1520939817895-060bdef4fe17?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'London',
        country: 'United Kingdom',
        region: 'Europe',
        costIndex: 'High',
        popularity: 97,
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
        description: 'A global metropolis filled with iconic red buses, royal history, West End theatre, and world museums.',
        activities: [
          {
            name: 'Tower of London & Crown Jewels',
            description: '1000 years of royal intrigue, Yeoman warders, and dazzling jewels.',
            category: 'History',
            estimatedCost: 45,
            duration: '3 hours',
            image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'London Eye Flight',
            description: 'Giant Ferris wheel offering 360-degree views of Big Ben and Parliament.',
            category: 'Sightseeing',
            estimatedCost: 40,
            duration: '1 hour',
            image: 'https://images.unsplash.com/photo-1529655683826-aba9b3e77383?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
      {
        name: 'Dubai',
        country: 'United Arab Emirates',
        region: 'Middle East',
        costIndex: 'High',
        popularity: 96,
        image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
        description: 'Futuristic luxury hub featuring the world\'s tallest skyscraper, desert safaris, and mega malls.',
        activities: [
          {
            name: 'Burj Khalifa 124th Floor Deck',
            description: 'Ascend the world\'s tallest tower for unmatched desert and ocean vistas.',
            category: 'Sightseeing',
            estimatedCost: 85,
            duration: '2 hours',
            image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=500&q=80',
          },
          {
            name: 'Desert Safari & BBQ Camp',
            description: 'Dune bashing 4x4 ride, camel riding, henna painting, and dinner show.',
            category: 'Adventure',
            estimatedCost: 95,
            duration: '6 hours',
            image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=500&q=80',
          },
        ],
      },
    ];

    const insertedCities = await City.insertMany(citiesData);
    console.log(`Inserted ${insertedCities.length} core cities.`);

    // Map inserted city names to ObjectIds
    const cityMap = {};
    insertedCities.forEach((c) => {
      cityMap[c.name] = c;
    });

    // Save initial saved destinations for demo user
    demoUser.savedDestinations = [cityMap['Paris']._id, cityMap['Jaipur']._id, cityMap['Dubai']._id];
    await demoUser.save();

    // 3. Create Sample Trips
    const sampleTrips = [
      {
        userId: demoUser._id,
        name: 'Golden Triangle Heritage Tour',
        description: 'Exploring the cultural riches, royal forts, and vibrant bazaars of Delhi, Jaipur, and Udaipur.',
        startDate: new Date('2026-10-10'),
        endDate: new Date('2026-10-18'),
        budget: 1500,
        coverImage: cityMap['Jaipur'].image,
        status: 'upcoming',
        isPublic: true,
        shareCode: 'GOLDEN-2026-TRIANGLE',
        stops: [
          {
            city: cityMap['Delhi']._id,
            startDate: new Date('2026-10-10'),
            endDate: new Date('2026-10-12'),
            stopOrder: 1,
            budget: 400,
            activities: [
              {
                activityId: cityMap['Delhi'].activities[0]._id,
                name: 'Red Fort & Old Delhi Heritage Walk',
                date: new Date('2026-10-11'),
                time: '09:00 AM',
                cost: 25,
                notes: 'Hire local guide at entry gate.',
              },
            ],
          },
          {
            city: cityMap['Jaipur']._id,
            startDate: new Date('2026-10-13'),
            endDate: new Date('2026-10-15'),
            stopOrder: 2,
            budget: 500,
            activities: [
              {
                activityId: cityMap['Jaipur'].activities[0]._id,
                name: 'Amer Fort Elephant & Palace Tour',
                date: new Date('2026-10-13'),
                time: '10:00 AM',
                cost: 30,
                notes: 'Arrive early to avoid long crowds.',
              },
            ],
          },
        ],
        expenses: [
          { category: 'transport', description: 'Delhi to Jaipur Train Ticket', amount: 45, expenseDate: new Date('2026-10-10') },
          { category: 'accommodation', description: 'Heritage Haveli Hotel Jaipur', amount: 220, expenseDate: new Date('2026-10-13') },
        ],
      },
      {
        userId: demoUser._id,
        name: 'Grand European Gateway: Paris & London',
        description: 'A 7-day luxurious trip experiencing fashion, art, and high tea across Paris and London.',
        startDate: new Date('2026-08-20'),
        endDate: new Date('2026-08-27'),
        budget: 3500,
        coverImage: cityMap['Paris'].image,
        status: 'ongoing',
        isPublic: true,
        shareCode: 'EUROPE-PARIS-LDN',
        stops: [
          {
            city: cityMap['Paris']._id,
            startDate: new Date('2026-08-20'),
            endDate: new Date('2026-08-23'),
            stopOrder: 1,
            budget: 1800,
            activities: [
              {
                activityId: cityMap['Paris'].activities[0]._id,
                name: 'Eiffel Tower Summit Experience',
                date: new Date('2026-08-21'),
                time: '04:00 PM',
                cost: 75,
                notes: 'Skip-the-line ticket reserved.',
              },
            ],
          },
          {
            city: cityMap['London']._id,
            startDate: new Date('2026-08-24'),
            endDate: new Date('2026-08-27'),
            stopOrder: 2,
            budget: 1700,
            activities: [
              {
                activityId: cityMap['London'].activities[0]._id,
                name: 'Tower of London & Crown Jewels',
                date: new Date('2026-08-25'),
                time: '11:00 AM',
                cost: 45,
                notes: 'Audio guide included.',
              },
            ],
          },
        ],
        expenses: [
          { category: 'transport', description: 'Eurostar Paris to London', amount: 150, expenseDate: new Date('2026-08-24') },
          { category: 'food', description: 'French Bakery Breakfast', amount: 35, expenseDate: new Date('2026-08-21') },
        ],
      },
      {
        userId: demoUser._id,
        name: 'Goa Coastal & Beach Holiday',
        description: 'Sun, surf, seafood, and historic Latin quarter walks in tropical Goa.',
        startDate: new Date('2026-04-01'),
        endDate: new Date('2026-04-06'),
        budget: 900,
        coverImage: cityMap['Goa'].image,
        status: 'completed',
        isPublic: true,
        shareCode: 'GOA-SUN-SEA-2026',
        stops: [
          {
            city: cityMap['Goa']._id,
            startDate: new Date('2026-04-01'),
            endDate: new Date('2026-04-06'),
            stopOrder: 1,
            budget: 900,
            activities: [
              {
                activityId: cityMap['Goa'].activities[0]._id,
                name: 'Baga & Calangute Water Sports',
                date: new Date('2026-04-02'),
                time: '02:00 PM',
                cost: 50,
                notes: 'Parasailing experience.',
              },
            ],
          },
        ],
        expenses: [
          { category: 'accommodation', description: 'Beachfront Resort Goa', amount: 450, expenseDate: new Date('2026-04-01') },
          { category: 'activity', description: 'Scuba Diving Session', amount: 120, expenseDate: new Date('2026-04-03') },
        ],
      },
    ];

    const insertedTrips = await Trip.insertMany(sampleTrips);
    console.log(`Inserted ${insertedTrips.length} sample trips.`);

    console.log('\n--- SEEDING COMPLETED SUCCESSFULLY ---');
    console.log('Demo Account: demo@globetrotter.com / password123');
    console.log('Total Cities:', insertedCities.length);
    console.log('Total Sample Trips:', insertedTrips.length);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
