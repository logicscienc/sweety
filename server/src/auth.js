import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from './db.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name?.trim() || !email?.includes('@') || !(password?.length >= 6)) {
    return res.status(400).json({ error: 'Enter a name, a valid email and a password of at least 6 characters.' });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)',
      [name.trim(), email.trim().toLowerCase(), hash]
    );
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email is already registered.' });
    throw err;
  }
  res.status(201).json({ message: 'Account created.' });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email?.trim().toLowerCase()]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password ?? '', user.password_hash))) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, name: user.name });
});

export function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Please log in.' });
  }
}