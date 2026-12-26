import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import Waiting from '../components/Waiting';
import { monthYear } from '../lib/format';
import { countDone } from '../lib/progress';
import { useApi } from '../useApi';

export default function Progress() {
  const { data, setData, error } = useApi('/progress');
  if (!data) return <Waiting error={error} />;

  const { plan, finished, checkins, scoreChange, checkinDue } = data;
  const done = countDone(plan);
  const next = plan.find((a) => a.status === 'todo');

  return (
    <>
      <h1>{done} of {plan.length} steps done</h1>
      <progress value={done} max={plan.length} aria-label="Steps done" />

      {next ? (
        <section className="card">
          <h2>Your next step</h2>
          <p>{next.title}</p>
          <Link className="button" to="/plan">Open my plan</Link>
        </section>
      ) : (
        <p>You have finished your plan. Update your profile when something changes, and we will check it again.</p>
      )}

      <section>
        <h2>Your score</h2>
        {scoreChange !== null && <Change points={scoreChange} since={checkins[0].checkedOn} />}
        {checkins.length > 0 && (
          <ul className="scores">
            {checkins.map((c) => (
              <li key={c.checkedOn}>{monthYear(c.checkedOn)} <strong>{c.score}</strong></li>
            ))}
          </ul>
        )}
        <Checkin due={checkinDue} onSaved={async () => setData(await api('/progress'))} />
      </section>

      {finished.length > 0 && (
        <section>
          <h2>Finished so far</h2>
          <ul>
            {finished.map((a) => <li key={a.code}>{a.title}</li>)}
          </ul>
        </section>
      )}
    </>
  );
}

// Says what happened, not why. Many things move a score, so we never take the credit.
function Change({ points, since }) {
  const text = points === 0 ? 'No change' : `${points > 0 ? 'Up' : 'Down'} ${Math.abs(points)} points`;
  return <p>{text} since {monthYear(since)}.</p>;
}

function Checkin({ due, onSaved }) {
  const [score, setScore] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/checkins', { method: 'POST', body: { score: Number(score) } });
      await onSaved();
      setScore('');
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit}>
      <label>
        {due ? 'Time to add this month’s score' : 'Change this month’s score'}
        <small>Copy it from your bank or credit bureau app. We never look it up.</small>
        <input type="number" min="300" max="900" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value)} required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Saving…' : 'Save my score'}</button>
    </form>
  );
}
