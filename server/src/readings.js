import { Router } from 'express';
import { pool } from './db.js';
import { requireAuth } from './auth.js';
import { validateReading, isDate } from './validate.js';

export const readingsRouter = Router();
readingsRouter.use(requireAuth);

const COLS = `id, to_char(reading_date, 'YYYY-MM-DD') AS date, slot, value`;
const LABELS = { fasting: 'Morning (fasting)', after_breakfast: 'After breakfast', after_lunch: 'After lunch', after_dinner: 'After dinner' };

readingsRouter.get('/', async (req, res) => {
  const { date, month } = req.query;
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);

  if (date && !isDate(date)) return res.status(400).json({ error: 'Please choose a valid date.' });
  if (month && !isDate(`${month}-01`)) return res.status(400).json({ error: 'Please choose a valid month.' });
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 124) {
    return res.status(400).json({ error: 'Invalid page or limit.' });
  }

  const where = `WHERE user_id = $1
    AND ($2::date IS NULL OR reading_date = $2::date)
    AND ($3::date IS NULL OR (reading_date >= $3::date AND reading_date < $3::date + INTERVAL '1 month'))`;
  const params = [req.userId, date || null, month ? `${month}-01` : null];

  const count = await pool.query(`SELECT COUNT(*)::int AS total FROM readings ${where}`, params);
  const { rows } = await pool.query(
    `SELECT ${COLS} FROM readings ${where}
     ORDER BY reading_date DESC, id LIMIT $4 OFFSET $5`,
    [...params, limit, (page - 1) * limit]
  );
  res.json({ data: rows, page, limit, total: count.rows[0].total });
});

async function save(req, res, id) {
  const error = validateReading(req.body);
  if (error) return res.status(400).json({ error });
  const { date, slot, value } = req.body;

  const { rows: others } = await pool.query(
    'SELECT slot FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
    [req.userId, date, id ?? 0]
  );
  if (others.length >= 4) return res.status(409).json({ error: 'You can add only 4 readings per day.' });
  const article = slot === 'fasting' ? 'a' : 'an';
const duplicate = { error: `You already have ${article} ${LABELS[slot]} reading for this date.` };
  if (others.some((r) => r.slot === slot)) return res.status(409).json(duplicate);

  const params = [req.userId, date, slot, Number(value)];
  const sql = id
    ? `UPDATE readings SET reading_date = $2, slot = $3, value = $4 WHERE user_id = $1 AND id = $5 RETURNING ${COLS}`
    : `INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4) RETURNING ${COLS}`;

  try {
    const { rows } = await pool.query(sql, id ? [...params, id] : params);
    if (!rows[0]) return res.status(404).json({ error: 'Reading not found.' });
    res.status(id ? 200 : 201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json(duplicate);
    throw err;
  }
}

readingsRouter.post('/', (req, res) => save(req, res));
readingsRouter.put('/:id', (req, res) => save(req, res, Number(req.params.id) || -1));

readingsRouter.delete('/:id', async (req, res) => {
  const { rowCount } = await pool.query(
    'DELETE FROM readings WHERE id = $1 AND user_id = $2',
    [Number(req.params.id) || -1, req.userId]
  );
  if (!rowCount) return res.status(404).json({ error: 'Reading not found.' });
  res.status(204).end();
});