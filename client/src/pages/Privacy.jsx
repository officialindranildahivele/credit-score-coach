import { useState } from 'react';
import { api } from '../api';

export default function Privacy({ loggedIn, isDemo, onDeleted }) {
  const [deleted, setDeleted] = useState(false);

  return (
    <>
      <h1>Your data and privacy</h1>

      <h2>What we save</h2>
      <p>
        Your name and email, the answers in your credit profile, your home-loan numbers,
        the scores you add, and which steps you use in the app.
      </p>

      <h2>What we never ask for</h2>
      <p>PAN, Aadhaar, account numbers, card numbers or documents.</p>

      <h2>What we use it for</h2>
      <p>
        Your report, plan, estimate and reminders, and to see where the app is hard to use.
        We do not sell or share it.
      </p>

      <h2>How long we keep it</h2>
      <p>Until you delete your account.</p>

      {isDemo && <p className="card">This is a demo account with made-up details, so there is nothing of yours to delete.</p>}
      {loggedIn && !isDemo && <DeleteAccount onDeleted={() => { setDeleted(true); onDeleted(); }} />}
      {deleted && <p className="card" role="status">Your account and all its data have been deleted.</p>}
    </>
  );
}

function DeleteAccount({ onDeleted }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/me', { method: 'DELETE', body: { password } });
      onDeleted();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="danger">
      <h2>Delete my account</h2>
      <p>This deletes everything above straight away. It cannot be undone.</p>
      <label>
        Type your password to confirm
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Deleting…' : 'Delete my account and data'}</button>
    </form>
  );
}
