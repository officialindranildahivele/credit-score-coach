import { useEffect, useState } from 'react';
import { api } from '../api';
import Waiting from '../components/Waiting';
import { rupees } from '../lib/format';
import { useApi } from '../useApi';

export default function Savings() {
  const { data: loan, error } = useApi('/home-loan');
  const firstTime = error?.status === 404; // no home loan saved yet, so show an empty form
  if (!loan && !firstTime) return <Waiting error={error} />;
  return <Calculator loan={loan} />;
}

function Calculator({ loan }) {
  const [form, setForm] = useState({
    outstanding: loan?.outstanding ?? '',
    annualRate: loan?.annualRate ?? '',
    yearsLeft: loan?.yearsLeft ?? '',
  });
  const [estimate, setEstimate] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Someone who saved a loan earlier sees the estimate straight away.
  useEffect(() => {
    if (loan) api('/savings').then(setEstimate).catch((err) => setError(err.message));
  }, [loan]);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setEstimate(null); // the old estimate no longer matches the form
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/home-loan', {
        method: 'PUT',
        body: {
          outstanding: Number(form.outstanding),
          annualRate: Number(form.annualRate),
          yearsLeft: Number(form.yearsLeft),
        },
      });
      setEstimate(await api('/savings'));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <>
      <h1>What a lower rate could mean for you</h1>
      <p>For people with a home loan. Your latest loan statement has all three numbers.</p>

      <form onSubmit={submit}>
        <label>
          Amount you still owe (₹)
          <input name="outstanding" type="number" min="1" inputMode="numeric" value={form.outstanding} onChange={change} required />
        </label>
        <label>
          Your interest rate (% a year)
          <input name="annualRate" type="number" min="1" max="29.99" step="0.01" inputMode="decimal" value={form.annualRate} onChange={change} required />
        </label>
        <label>
          Years left on the loan
          <input name="yearsLeft" type="number" min="1" max="40" inputMode="numeric" value={form.yearsLeft} onChange={change} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Working it out…' : 'Show my estimate'}</button>
      </form>

      {estimate && <Estimate estimate={estimate} />}
      {estimate && <Expert form={form} />}
    </>
  );
}

function Estimate({ estimate }) {
  return (
    <section aria-live="polite">
      <h2>Your estimate</h2>
      <p>At {estimate.currentRate}%, you pay about {rupees(estimate.currentEmi)} a month.</p>
      <ul className="scenarios">
        {estimate.scenarios.map((s) => (
          <li key={s.newRate}>
            <p>If your rate dropped to {s.newRate}%</p>
            <strong>{rupees(s.monthlySaving)} less a month</strong>
            <p>About {rupees(s.totalSaving)} less in total</p>
          </li>
        ))}
      </ul>
      <p className="note">
        This is an estimate, not an offer. Your bank decides your rate, and your score is only one part of that.
        We assumed: {estimate.assumes.join('; ').toLowerCase()}.
      </p>
    </section>
  );
}

// A demo of the handover. It shows what would be shared before anything is sent.
function Expert({ form }) {
  const [open, setOpen] = useState(false);

  function toggle() {
    // Count the click. If counting fails, the user should never notice.
    if (!open) api('/events', { method: 'POST', body: { name: 'expert_clicked' } }).catch(() => {});
    setOpen(!open);
  }

  return (
    <>
      <button className="wide" aria-expanded={open} onClick={toggle}>Talk to an expert</button>
      {open && (
        <section className="card">
          <h2>What the expert would see</h2>
          <ul>
            <li>Amount you still owe: {rupees(Number(form.outstanding))}</li>
            <li>Your rate: {form.annualRate}% a year</li>
            <li>Years left: {form.yearsLeft}</li>
          </ul>
          <p>Only these three numbers, and only if you agree. This is a demo, so nothing has been sent.</p>
        </section>
      )}
    </>
  );
}
