import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { databaseConfigured, pool } from './db/pool.js';

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const fail = (res, error) => { console.error(error); res.status(500).json({ success: false, message: 'Something went wrong' }); };

app.get('/api/health', async (_req, res) => {
  try {
    if (!databaseConfigured) throw new Error('DATABASE_URL is not configured');
    await pool.query('SELECT 1');
    res.json({ success: true, server: 'running', database: 'connected' });
  } catch (error) {
    console.error('Database health check failed:', error.message);
    res.status(503).json({ success: false, server: 'running', database: 'disconnected', message: 'PostgreSQL is not reachable' });
  }
});

app.get('/api/trips', async (_req, res) => { try {
  const q = `SELECT t.*, COUNT(s.id)::int AS city_count, STRING_AGG(c.name, ' → ' ORDER BY s.stop_order) AS cities
    FROM trips t LEFT JOIN trip_stops s ON s.trip_id=t.id LEFT JOIN cities c ON c.id=s.city_id WHERE t.user_id=1 GROUP BY t.id ORDER BY t.created_at DESC`;
  ok(res, (await pool.query(q)).rows);
} catch(e) { fail(res,e); } });

app.get('/api/trips/:id', async (req,res) => { try {
  const trip = (await pool.query('SELECT * FROM trips WHERE id=$1 AND user_id=1',[req.params.id])).rows[0];
  if (!trip) return res.status(404).json({ success:false, message:'Trip not found' });
  const stops = (await pool.query(`SELECT s.*, c.name city_name,c.country,c.image city_image FROM trip_stops s JOIN cities c ON c.id=s.city_id WHERE s.trip_id=$1 ORDER BY s.stop_order`,[trip.id])).rows;
  for (const stop of stops) stop.activities=(await pool.query(`SELECT ta.*,a.name,a.category,a.description,a.image FROM trip_activities ta JOIN activities a ON a.id=ta.activity_id WHERE ta.trip_stop_id=$1 ORDER BY ta.activity_date,ta.start_time`,[stop.id])).rows;
  ok(res,{...trip,stops});
} catch(e) { fail(res,e); } });

app.post('/api/trips', async (req,res) => { try { const {name,description,start_date,end_date,budget,cover_image}=req.body;
  if(!name) return res.status(400).json({success:false,message:'Trip name is required'});
  const q='INSERT INTO trips (user_id,name,description,start_date,end_date,budget,cover_image) VALUES (1,$1,$2,$3,$4,$5,$6) RETURNING *';
  ok(res,(await pool.query(q,[name,description||'',start_date||null,end_date||null,budget||0,cover_image||''])).rows[0],201);
} catch(e) { fail(res,e); } });
app.put('/api/trips/:id', async (req,res) => { try { const {name,description,start_date,end_date,budget,cover_image}=req.body; const q='UPDATE trips SET name=$1,description=$2,start_date=$3,end_date=$4,budget=$5,cover_image=$6,updated_at=CURRENT_TIMESTAMP WHERE id=$7 AND user_id=1 RETURNING *'; const r=await pool.query(q,[name,description,start_date,end_date,budget,cover_image,req.params.id]); if(!r.rows[0])return res.status(404).json({success:false,message:'Trip not found'});ok(res,r.rows[0]); }catch(e){fail(res,e);} });
app.delete('/api/trips/:id',async(req,res)=>{try{await pool.query('DELETE FROM trips WHERE id=$1 AND user_id=1',[req.params.id]);ok(res,{message:'Trip deleted'});}catch(e){fail(res,e);}});

app.get('/api/cities',async(_req,res)=>{try{ok(res,(await pool.query('SELECT * FROM cities ORDER BY popularity DESC')).rows);}catch(e){fail(res,e);}});
app.get('/api/cities/search',async(req,res)=>{try{const q=`%${req.query.q||''}%`;ok(res,(await pool.query('SELECT * FROM cities WHERE name ILIKE $1 OR country ILIKE $1 OR region ILIKE $1 ORDER BY popularity DESC',[q])).rows);}catch(e){fail(res,e);}});
app.get('/api/cities/:id',async(req,res)=>{try{const city=(await pool.query('SELECT * FROM cities WHERE id=$1',[req.params.id])).rows[0];if(!city)return res.status(404).json({success:false,message:'City not found'});ok(res,city);}catch(e){fail(res,e);}});
app.get('/api/activities',async(_req,res)=>{try{ok(res,(await pool.query('SELECT a.*,c.name city_name FROM activities a JOIN cities c ON c.id=a.city_id ORDER BY a.name')).rows);}catch(e){fail(res,e);}});
app.get('/api/activities/search',async(req,res)=>{try{const q=`%${req.query.q||''}%`;ok(res,(await pool.query('SELECT a.*,c.name city_name FROM activities a JOIN cities c ON c.id=a.city_id WHERE a.name ILIKE $1 OR a.category ILIKE $1',[q])).rows);}catch(e){fail(res,e);}});
app.get('/api/activities/:id',async(req,res)=>{try{const activity=(await pool.query('SELECT a.*,c.name city_name FROM activities a JOIN cities c ON c.id=a.city_id WHERE a.id=$1',[req.params.id])).rows[0];if(!activity)return res.status(404).json({success:false,message:'Activity not found'});ok(res,activity);}catch(e){fail(res,e);}});
app.get('/api/cities/:cityId/activities',async(req,res)=>{try{ok(res,(await pool.query('SELECT * FROM activities WHERE city_id=$1 ORDER BY name',[req.params.cityId])).rows);}catch(e){fail(res,e);}});

app.post('/api/trips/:tripId/stops',async(req,res)=>{try{const {city_id,start_date,end_date}=req.body;const order=(await pool.query('SELECT COALESCE(MAX(stop_order),0)+1 n FROM trip_stops WHERE trip_id=$1',[req.params.tripId])).rows[0].n;ok(res,(await pool.query('INSERT INTO trip_stops (trip_id,city_id,start_date,end_date,stop_order) VALUES($1,$2,$3,$4,$5) RETURNING *',[req.params.tripId,city_id,start_date,end_date,order])).rows[0],201);}catch(e){fail(res,e);}});
app.put('/api/stops/:id',async(req,res)=>{try{const {start_date,end_date,stop_order}=req.body;ok(res,(await pool.query('UPDATE trip_stops SET start_date=$1,end_date=$2,stop_order=$3 WHERE id=$4 RETURNING *',[start_date,end_date,stop_order,req.params.id])).rows[0]);}catch(e){fail(res,e);}});
app.delete('/api/stops/:id',async(req,res)=>{try{await pool.query('DELETE FROM trip_stops WHERE id=$1',[req.params.id]);ok(res,{message:'Stop deleted'});}catch(e){fail(res,e);}});
app.post('/api/stops/:stopId/activities',async(req,res)=>{try{const {activity_id,activity_date,start_time,end_time,cost,notes}=req.body;const n=(await pool.query('SELECT COALESCE(MAX(activity_order),0)+1 n FROM trip_activities WHERE trip_stop_id=$1',[req.params.stopId])).rows[0].n;ok(res,(await pool.query('INSERT INTO trip_activities (trip_stop_id,activity_id,activity_date,start_time,end_time,cost,notes,activity_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',[req.params.stopId,activity_id,activity_date,start_time||null,end_time||null,cost||0,notes||'',n])).rows[0],201);}catch(e){fail(res,e);}});
app.put('/api/trip-activities/:id',async(req,res)=>{try{const {activity_date,start_time,end_time,cost,notes,activity_order}=req.body;ok(res,(await pool.query('UPDATE trip_activities SET activity_date=$1,start_time=$2,end_time=$3,cost=$4,notes=$5,activity_order=$6 WHERE id=$7 RETURNING *',[activity_date,start_time,end_time,cost,notes,activity_order,req.params.id])).rows[0]);}catch(e){fail(res,e);}});
app.delete('/api/trip-activities/:id',async(req,res)=>{try{await pool.query('DELETE FROM trip_activities WHERE id=$1',[req.params.id]);ok(res,{message:'Activity removed'});}catch(e){fail(res,e);}});

app.get('/api/trips/:tripId/expenses',async(req,res)=>{try{ok(res,(await pool.query('SELECT * FROM expenses WHERE trip_id=$1 ORDER BY expense_date',[req.params.tripId])).rows);}catch(e){fail(res,e);}});
app.post('/api/trips/:tripId/expenses',async(req,res)=>{try{const {trip_stop_id,category,description,amount,expense_date}=req.body;ok(res,(await pool.query('INSERT INTO expenses (trip_id,trip_stop_id,category,description,amount,expense_date) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[req.params.tripId,trip_stop_id||null,category,description,amount,expense_date||null])).rows[0],201);}catch(e){fail(res,e);}});
app.put('/api/expenses/:id',async(req,res)=>{try{const {category,description,amount,expense_date}=req.body;ok(res,(await pool.query('UPDATE expenses SET category=$1,description=$2,amount=$3,expense_date=$4 WHERE id=$5 RETURNING *',[category,description,amount,expense_date,req.params.id])).rows[0]);}catch(e){fail(res,e);}});
app.delete('/api/expenses/:id',async(req,res)=>{try{await pool.query('DELETE FROM expenses WHERE id=$1',[req.params.id]);ok(res,{message:'Expense deleted'});}catch(e){fail(res,e);}});
app.get('/api/trips/:tripId/budget',async(req,res)=>{try{
  const trip=(await pool.query('SELECT budget,start_date,end_date FROM trips WHERE id=$1 AND user_id=1',[req.params.tripId])).rows[0];
  if(!trip)return res.status(404).json({success:false,message:'Trip not found'});
  const breakdown=(await pool.query(`SELECT CASE WHEN category='activity' THEN 'activities' ELSE category END AS category, SUM(amount)::float AS amount FROM expenses WHERE trip_id=$1 GROUP BY category ORDER BY category`,[req.params.tripId])).rows;
  const totalExpenses=breakdown.reduce((total,row)=>total+Number(row.amount),0);
  const activityEstimated=Number((await pool.query('SELECT COALESCE(SUM(ta.cost),0) AS total FROM trip_activities ta JOIN trip_stops ts ON ts.id=ta.trip_stop_id WHERE ts.trip_id=$1',[req.params.tripId])).rows[0].total);
  const days=trip.start_date&&trip.end_date?Math.max(1,Math.round((new Date(trip.end_date)-new Date(trip.start_date))/86400000)+1):1;
  ok(res,{budget:Number(trip.budget),totalExpenses,activityEstimated,spent:totalExpenses,remaining:Number(trip.budget)-totalExpenses,averagePerDay:totalExpenses/days,breakdown});
}catch(e){fail(res,e);}});
app.post('/api/trips/:tripId/share',async(req,res)=>{try{const code=`GT-${Math.random().toString(36).slice(2,8).toUpperCase()}`;const q='INSERT INTO shared_trips (trip_id,share_code,is_public) VALUES($1,$2,true) ON CONFLICT(trip_id) DO UPDATE SET share_code=EXCLUDED.share_code,is_public=true RETURNING *';ok(res,(await pool.query(q,[req.params.tripId,code])).rows[0]);}catch(e){fail(res,e);}});
app.get('/api/share/:shareCode',async(req,res)=>{try{const found=(await pool.query('SELECT trip_id FROM shared_trips WHERE share_code=$1 AND is_public=true',[req.params.shareCode])).rows[0];if(!found)return res.status(404).json({success:false,message:'Shared trip not found'});const trip=(await pool.query('SELECT * FROM trips WHERE id=$1',[found.trip_id])).rows[0];const stops=(await pool.query('SELECT s.*,c.name city_name FROM trip_stops s JOIN cities c ON c.id=s.city_id WHERE s.trip_id=$1 ORDER BY stop_order',[trip.id])).rows;for(const stop of stops)stop.activities=(await pool.query('SELECT ta.*,a.name,a.category FROM trip_activities ta JOIN activities a ON a.id=ta.activity_id WHERE ta.trip_stop_id=$1 ORDER BY ta.activity_date,ta.start_time',[stop.id])).rows;ok(res,{...trip,stops});}catch(e){fail(res,e);}});
app.post('/api/share/:shareCode/copy',async(req,res)=>{const client=await pool.connect();try{await client.query('BEGIN');const source=(await client.query('SELECT t.* FROM shared_trips sh JOIN trips t ON t.id=sh.trip_id WHERE sh.share_code=$1 AND sh.is_public=true',[req.params.shareCode])).rows[0];if(!source){await client.query('ROLLBACK');return res.status(404).json({success:false,message:'Shared trip not found'});}const copy=(await client.query('INSERT INTO trips(user_id,name,description,start_date,end_date,budget,cover_image) VALUES(1,$1,$2,$3,$4,$5,$6) RETURNING *',[`${source.name} (Copy)`,source.description,source.start_date,source.end_date,source.budget,source.cover_image])).rows[0];const stops=(await client.query('SELECT * FROM trip_stops WHERE trip_id=$1 ORDER BY stop_order',[source.id])).rows;for(const stop of stops){const newStop=(await client.query('INSERT INTO trip_stops(trip_id,city_id,start_date,end_date,stop_order) VALUES($1,$2,$3,$4,$5) RETURNING id',[copy.id,stop.city_id,stop.start_date,stop.end_date,stop.stop_order])).rows[0];const acts=(await client.query('SELECT * FROM trip_activities WHERE trip_stop_id=$1',[stop.id])).rows;for(const a of acts)await client.query('INSERT INTO trip_activities(trip_stop_id,activity_id,activity_date,start_time,end_time,cost,notes,activity_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[newStop.id,a.activity_id,a.activity_date,a.start_time,a.end_time,a.cost,a.notes,a.activity_order]);}const expenses=(await client.query('SELECT * FROM expenses WHERE trip_id=$1',[source.id])).rows;for(const e of expenses)await client.query('INSERT INTO expenses(trip_id,category,description,amount,expense_date) VALUES($1,$2,$3,$4,$5)',[copy.id,e.category,e.description,e.amount,e.expense_date]);await client.query('COMMIT');ok(res,copy,201);}catch(e){await client.query('ROLLBACK');fail(res,e);}finally{client.release();}});

app.listen(PORT,()=>console.log(`GlobeTrotter API running on ${PORT}`));
