import 'dotenv/config';
import { connectDB } from './config/db.js';
import City from './models/City.js';
import Activity from './models/Activity.js';

const cities = [
  ['Mumbai','India','Asia','A high-energy coastal city of cinema, markets and dramatic sunsets.',45,91], ['Delhi','India','Asia','A living museum where grand Mughal landmarks meet creative neighborhoods.',42,88], ['Jaipur','India','Asia','The rose-hued gateway to Rajasthan’s palaces, craft and colour.',38,86], ['Goa','India','Asia','Easygoing beaches, Portuguese heritage and unforgettable seafood.',48,93], ['Bengaluru','India','Asia','Garden-city energy, specialty coffee and a thriving food scene.',43,79], ['Kochi','India','Asia','Lagoons, spice markets and centuries of layered coastal history.',39,81], ['Dubai','United Arab Emirates','Middle East','A spectacular desert metropolis made for bold experiences.',77,94], ['Singapore','Singapore','Asia','A lush, meticulous city where hawker food meets future-facing design.',72,90], ['Bangkok','Thailand','Asia','Electric street life, glittering temples and extraordinary flavor.',44,92], ['Tokyo','Japan','Asia','Precise, playful and endlessly surprising at every turn.',82,96], ['London','United Kingdom','Europe','Historic landmarks, lively markets and culture around every corner.',86,93], ['Paris','France','Europe','Timeless boulevards, intimate bistros and art at its heart.',84,95], ['Rome','Italy','Europe','Ancient grandeur paired with late-night piazza life.',68,92], ['Barcelona','Spain','Europe','Gaudí, golden beaches and an always-on Mediterranean spirit.',65,91], ['New York','United States','North America','A world of neighborhoods, ambition and iconic city moments.',91,97]
];
const image = (name) => `https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85&sig=${encodeURIComponent(name)}`;

async function seed() {
  await connectDB();
  const docs = await Promise.all(cities.map(async ([name,country,region,description,costIndex,popularity]) => City.findOneAndUpdate(
    { name, country },
    { name, country, region, description, costIndex, popularity, image: image(name) },
    { new: true, upsert: true, runValidators: true }
  )));
  const activityData = docs.flatMap((city) => [
    { name: `Explore ${city.name} highlights`, city: city._id, category: 'Sightseeing', description: `A curated introduction to the best of ${city.name}.`, image: city.image, duration: 3, estimatedCost: 25, rating: 4.8 },
    { name: `${city.name} food walk`, city: city._id, category: 'Food & drink', description: 'Taste local favorites with an expert guide.', image: city.image, duration: 2.5, estimatedCost: 32, rating: 4.7 },
    { name: 'Golden hour photo stroll', city: city._id, category: 'Culture', description: 'Discover beautiful streets and stories at the perfect time of day.', image: city.image, duration: 2, estimatedCost: 18, rating: 4.6 }
  ]);
  await Promise.all(activityData.map(({ name, city, ...activity }) => Activity.findOneAndUpdate(
    { name, city }, { name, city, ...activity }, { new: true, upsert: true, runValidators: true }
  )));
  console.log(`Upserted ${docs.length} cities and ${activityData.length} activities.`);
  process.exit(0);
}
seed().catch((error) => { console.error(error); process.exit(1); });
