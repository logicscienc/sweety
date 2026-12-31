import { Router } from 'express';
import { pool } from './db.js';
import { requireAuth } from './auth.js';
import { isDate, today } from './validate.js';
import { getRanges } from './ranges.js';

export const reportsRouter = Router();
reportsRouter.use(requireAuth);

async function summary(userId, { from, to }) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count, MAX(value) AS highest, MIN(value) AS lowest,
            ROUND(AVG(value), 1)::float AS average
     FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, from, to]
  );
  return { from, to, ...rows[0] };
}

reportsRouter.get('/', async (req, res) => {
  const date = req.query.date || today();
  if (!isDate(date)) return res.status(400).json({ error: 'Please choose a valid date.' });
  if (date > today()) return res.status(400).json({ error: 'Date cannot be in the future.' });

  const ranges = getRanges(date);
  const [daily, monthToDate, monthly] = await Promise.all(
    [ranges.daily, ranges.monthToDate, ranges.monthly].map((r) => summary(req.userId, r))
  );
  const { rows: readings } = await pool.query(
    `SELECT id, slot, value FROM readings WHERE user_id = $1 AND reading_date = $2
     ORDER BY array_position(ARRAY['fasting','after_breakfast','after_lunch','after_dinner'], slot)`,
    [req.userId, date]
  );
  res.json({ daily: { ...daily, readings }, monthToDate, monthly });
});