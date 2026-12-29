import { useState } from 'react';
import { api } from '../api';

export default function Auth({ onLogin, onDemo }) {
  const expired = window.location.search === '?expired'; // api.js sends people here
  const [isNew, setIsNew] = useState(!expired);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setError('');
    setBusy(true);
    try {
      if (isNew) await api('/auth/register', { method: 'POST', body: form });
      const { token } = await api('/auth/login', {
        method: 'POST',
        body: { email: form.email, password: form.password },
      });
      onLogin(token, isNew);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function tryDemo() {
    setError('');
    setBusy(true);
    try {
      const { token } = await api('/auth/demo', { method: 'POST' });
      onDemo(token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Find out what is pulling your credit score down</h1>
      <p>And what a better score could save you on your home loan.</p>
      <ul className="points">
        <li>Free, and takes about 3 minutes</li>
        <li>No PAN, account numbers or documents</li>
        <li>Using this app does not affect your score</li>
      </ul>

      <div className="try">
        <button className="secondary" onClick={tryDemo} disabled={busy}>Try the demo</button>
        <small>Look around as Priya, a made-up person. No sign-up needed.</small>
      </div>

      <form onSubmit={submit}>
        <h2>{isNew ? 'Create your account' : 'Log in'}</h2>
        {expired && !isNew && <p>You were logged out to keep your data safe. Log in to carry on.</p>}
        {isNew && (
          <label>
            Name
            <input name="name" value={form.name} onChange={change} autoComplete="name" maxLength={100} required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            autoComplete={isNew ? 'new-password' : 'current-password'}
            minLength={isNew ? 8 : undefined}
            required
          />
          {isNew && <small>At least 8 characters</small>}
        </label>

        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Get started' : 'Log in'}</button>
      </form>

      <button className="link" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'Already have an account? Log in' : 'New here? Create an account'}
      </button>
    </>
  );
}
