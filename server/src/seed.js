import bcrypt from 'bcrypt';
import { pool } from './db.js';
import { SLOTS } from './validate.js';

const email = 'demo@sweety.com';
await pool.query('DELETE FROM users WHERE email = $1', [email]);
const { rows } = await pool.query(
  'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
  ['Demo User', email, await bcrypt.hash('demo1234', 10)]
);

for (let day = 0; day < 45; day++) {
  const date = new Date(Date.now() - day * 86400000).toLocaleDateString('en-CA');
  for (const slot of SLOTS) {
    await pool.query(
      'INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1, $2, $3, $4)',
      [rows[0].id, date, slot, 80 + Math.floor(Math.random() * 100)]
    );
  }
}

await pool.end();
console.log(`Seeded ${email} / demo1234`);