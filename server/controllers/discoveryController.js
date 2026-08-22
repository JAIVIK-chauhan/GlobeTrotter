import City from '../models/City.js';
import Activity from '../models/Activity.js';

export async function listCities(req, res) {
  const cities = await City.find().sort({ popularity: -1 }).limit(Number(req.query.limit) || 50);
  res.json(cities);
}
export async function cityActivities(req, res) {
  const activities = await Activity.find({ city: req.params.cityId }).sort({ rating: -1 });
  res.json(activities);
}
