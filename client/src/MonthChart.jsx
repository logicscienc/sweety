import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { api } from './api';

const LINES = [
  ['fasting', 'Fasting', '#9333ea'],
  ['after_breakfast', 'After breakfast', '#2563eb'],
  ['after_lunch', 'After lunch', '#16a34a'],
  ['after_dinner', 'After dinner', '#ea580c']
];

export default function MonthChart({ date, refreshKey }) {
  const [points, setPoints] = useState([]);
  const month = date.slice(0, 7);

  useEffect(() => {
    if (!month) return;
    let cancelled = false;

    api(`/readings?month=${month}&limit=124`)
      .then(({ data }) => {
        const days = {};
        for (const r of data) {
          days[r.date] ??= { day: r.date.slice(8) };
          days[r.date][r.slot] = r.value;
        }
        if (!cancelled) setPoints(Object.keys(days).sort().map((d) => days[d]));
      })
      .catch(() => !cancelled && setPoints([]));

    return () => { cancelled = true; };
  }, [month, refreshKey]);

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-gray-800">Readings in {month}</h3>
      {points.length === 0 ? (
        <p className="text-center text-sm text-gray-500">No readings this month.</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={points}>
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />
            {LINES.map(([key, name, color]) => (
              <Line key={key} dataKey={key} name={name} stroke={color} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}