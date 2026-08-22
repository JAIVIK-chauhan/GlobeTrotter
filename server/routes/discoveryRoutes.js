import { Router } from 'express';
import { cityActivities, listCities } from '../controllers/discoveryController.js';
const router = Router();
router.get('/cities', listCities);
router.get('/cities/:cityId/activities', cityActivities);
export default router;
