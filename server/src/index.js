import express from 'express';
import { authRouter } from './auth.js';
import { readingsRouter } from './readings.js';
import { reportsRouter } from './reports.js';

const app = express();
app.use(express.json());

app.use('/api/auth', authRouter);
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/readings', readingsRouter);
app.use('/api/reports', reportsRouter);

app.listen(process.env.PORT, () => console.log('Server running'));