import { useState, type FormEvent } from 'react';
import { login } from '../api/client';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      await login(email, password);
      setStatus('success');
      setMessage('Logged in — token received from the API.');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Login failed');
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit(e);
      }}
      className="bg-white rounded-lg shadow-md p-6 space-y-4"
    >
      <h2 className="text-lg font-semibold text-gray-900">Log in</h2>
      <label className="block">
        <span className="text-sm text-gray-600">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="text-sm text-gray-600">Password</span>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={status === 'loading'}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {status === 'loading' ? 'Logging in…' : 'Log in'}
      </button>
      {message && (
        <p role="status" className={status === 'error' ? 'text-red-600' : 'text-green-700'}>
          {message}
        </p>
      )}
    </form>
  );
}
