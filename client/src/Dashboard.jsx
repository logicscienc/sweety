import { useState, useEffect } from 'react';
import { api } from './api';
import MonthChart from './MonthChart';

const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner'
};

const today = () => new Date().toLocaleDateString('en-CA');

export default function Dashboard() {
  const [date, setDate] = useState(today());
  const [report, setReport] = useState(null);
  const [slot, setSlot] = useState('fasting');
  const [value, setValue] = useState('');
  const [editId, setEditId] = useState(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const deleting = deletingId !== null;

  // Fetch report whenever selected date changes
  useEffect(() => {
    if (!date) return;

    let cancelled = false;

    async function fetchReport() {
      try {
        setLoading(true);
        setError('');

        const data = await api(`/reports?date=${date}`);

        if (!cancelled) {
          setReport(data);
        }
      } catch (err) {
        if (!cancelled) {
          setReport(null);
          setError(err.message || 'Unable to load report.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchReport();

    return () => {
      cancelled = true;
    };
  }, [date]);

  // Reset form
  function reset() {
    setEditId(null);
    setValue('');
    setSlot('fasting');
    setError('');
  }

  // Add or update reading
  async function save(e) {
    e.preventDefault();
    setError('');

    if (value === '') {
      setError('Please enter a glucose value.');
      return;
    }

    if (!Number.isInteger(Number(value)) ||
        Number(value) < 40 || Number(value) > 600) {
      setError('Value must be between 40 and 600 mg/dl.');
      return;
    }

    try {
      setSaving(true);

      await api(
        editId ? `/readings/${editId}` : '/readings',
        editId ? 'PUT' : 'POST',
        { date, slot, value: Number(value) }
      );

      reset();

      // Refresh report after saving
      await refreshReport();
    } catch (err) {
      setError(err.message || 'Unable to save reading.');
    } finally {
      setSaving(false);
    }
  }

  // Refresh report manually after CRUD operations
  async function refreshReport() {
    try {
      const data = await api(`/reports?date=${date}`);
      setReport(data);
    } catch (err) {
      setError(err.message || 'Unable to refresh report.');
    }
  }

  // Delete reading
  async function remove(id) {
    if (!window.confirm('Are you sure you want to delete this reading?')) {
      return;
    }

    try {
      setDeletingId(id);
      setError('');

      await api(`/readings/${id}`, 'DELETE');

      reset();
      await refreshReport();
    } catch (err) {
      setError(err.message || 'Unable to delete reading.');
    } finally {
      setDeletingId(null);
    }
  }

  // Edit reading
  function editReading(reading) {
    setEditId(reading.id);
    setSlot(reading.slot);
    setValue(String(reading.value));
    setError('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Logout
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    location.href = '/login';
  }

  const inputStyle =
    'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100';

  const reportCards = report
    ? [
        ['Daily', report.daily],
        ['Month-to-date', report.monthToDate],
        ['Previous month', report.monthly]
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#F7F6FC]">

      {/* Header */}
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-xl text-purple-600">
              ♥
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Sweety
              </h1>
              <p className="text-xs text-gray-500">
                Blood Glucose Tracker
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-gray-600 sm:block">
              Hi, {localStorage.getItem('name')}
            </span>

            <button
              onClick={logout}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Log out
            </button>
          </div>

        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">

        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Your Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Track and review your daily glucose readings.
          </p>
        </div>

        {/* Form and chart side by side */}
        <div className="grid items-start gap-6 lg:grid-cols-2">

          {/* Add Reading Form */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-5">
              <h3 className="text-lg font-semibold text-gray-800">
                {editId ? 'Update reading' : 'Add a reading'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Enter your blood glucose level in mg/dl.
              </p>
            </div>

            <form onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Reading date
                </label>

                <input
                  type="date"
                  value={date}
                  max={today()}
                  required
                  onChange={(e) => {
                    setDate(e.target.value);
                    reset();
                  }}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Time slot
                </label>

                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className={inputStyle}
                >
                  {Object.entries(SLOTS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Glucose value (mg/dl)
                </label>

                <input
                  type="number"
                  min="40"
                  max="600"
                  step="1"
                  placeholder="e.g. 110"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className={inputStyle}
                />
              </div>

              <div className="flex items-end gap-2">

                <button
                  type="submit"
                  disabled={saving || loading || deleting}
                  className="flex-1 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editId
                      ? 'Update reading'
                      : '+ Add reading'}
                </button>

                {editId && (
                  <button
                    type="button"
                    onClick={reset}
                    className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                )}

              </div>

            </form>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

          </section>

          <MonthChart date={date} refreshKey={report} />

        </div>

        {/* Daily Readings */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Daily readings
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Your recorded glucose levels for the selected date.
              </p>
            </div>

            <span className="rounded-lg bg-purple-50 px-3 py-2 text-sm font-medium text-purple-700">
              {report?.daily?.count ?? 0} {report?.daily?.count === 1 ? 'reading' : 'readings'}
            </span>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-gray-500">
              Loading readings...
            </p>
          ) : !report ? (
            <p className="py-8 text-center text-sm text-red-500">
              Unable to load readings. Please try changing the date.
            </p>
          ) : report.daily.readings.length === 0 ? (

            <div className="rounded-xl bg-gray-50 px-4 py-10 text-center">
              <p className="text-2xl">♡</p>
              <p className="mt-2 font-medium text-gray-700">
                No readings yet
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Add your first glucose reading using the form above.
              </p>
            </div>

          ) : (

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="pb-3 font-medium">Time slot</th>
                    <th className="pb-3 font-medium">Glucose level</th>
                    <th className="pb-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {report.daily.readings.map((r) => (
                    <tr key={r.id} className="border-b border-gray-50 last:border-0">

                      <td className="py-4 font-medium text-gray-700">
                        {SLOTS[r.slot]}
                      </td>

                      <td className="py-4 font-semibold text-gray-800">
                        {r.value}{' '}
                        <span className="text-xs font-normal text-gray-500">
                          mg/dl
                        </span>
                      </td>

                      <td className="whitespace-nowrap py-4 text-right">
                        <button
                          onClick={() => editReading(r)}
                          disabled={deleting}
                          className="mr-3 font-medium text-purple-600 hover:text-purple-800"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => remove(r.id)}
                          disabled={deleting}
                          className="font-medium text-red-500 hover:text-red-700 disabled:opacity-50"
                        >
                          {deletingId === r.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          )}

        </section>

        {/* Reports */}
        <section>

          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Glucose reports
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Overview of your readings across different periods.
            </p>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-gray-500">
              Loading reports...
            </p>
          ) : report ? (

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {reportCards.map(([title, r]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >

                  <h4 className="font-semibold text-gray-800">
                    {title}
                  </h4>

                  <p className="mt-1 text-xs text-gray-500">
                    {r.from} – {r.to}
                  </p>

                  {r.count === 0 ? (

                    <div className="mt-5 rounded-lg bg-gray-50 p-4 text-center">
                      <p className="text-sm text-gray-500">
                        No readings for this period.
                      </p>
                    </div>

                  ) : (

                    <div className="mt-5 space-y-3">

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Highest</span>
                        <span className="font-semibold text-gray-800">
                          {r.highest} mg/dl
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Lowest</span>
                        <span className="font-semibold text-gray-800">
                          {r.lowest} mg/dl
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Average</span>
                        <span className="font-semibold text-purple-600">
                          {Number(r.average).toFixed(1)} mg/dl
                        </span>
                      </div>

                      <div className="flex justify-between border-t border-gray-100 pt-3 text-sm">
                        <span className="text-gray-500">Total readings</span>
                        <span className="font-semibold text-gray-800">
                          {r.count}
                        </span>
                      </div>

                    </div>
                  )}

                </div>
              ))}

            </div>

          ) : null}

        </section>

      </main>
    </div>
  );
}

