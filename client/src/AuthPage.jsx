
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const form = Object.fromEntries(new FormData(e.target));

    try {
      if (isRegister) {
        await api('/auth/register', 'POST', form);
      }

      const { token, name } = await api('/auth/login', 'POST', form);

      localStorage.setItem('token', token);
      localStorage.setItem('name', name);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6FC] flex items-center justify-center px-4">

      <div className="w-full max-w-md rounded-2xl bg-white border border-gray-100 shadow-sm p-8 sm:p-10">

        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-2xl text-purple-600">
            ♥
          </div>

          <h1 className="text-2xl font-bold text-gray-800">
            Sweety
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Your daily blood glucose tracker
          </p>
        </div>

        {/* Heading */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800">
            {isRegister ? 'Create an account' : 'Welcome back'}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {isRegister
              ? 'Sign up to start tracking your glucose readings.'
              : 'Log in to view and manage your readings.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {isRegister && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                name="name"
                type="text"
                placeholder="Enter your name"
                required
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              required
              autoComplete="email"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="Enter your password"
              required
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : isRegister ? 'Create Account' : 'Log In'}
          </button>

        </form>

        <div className="mt-6 border-t border-gray-100 pt-5 text-center">
          <p className="text-sm text-gray-500">
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="ml-1 font-semibold text-purple-600 hover:text-purple-700"
            >
              {isRegister ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
