import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../api';

const EMPTY = {
  hasCreditCard: false, hasHomeLoan: false, hasOtherLoan: false,
  cardLimit: '', cardBalance: '', billDueDay: '',
  latePayments12m: '0', applications6m: '0', oldestAccountYears: '',
};

// Inputs hold text. The API wants numbers, or null when the user skipped a question.
const toNumber = (text) => (text === '' ? null : Number(text));

export default function Profile() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('loading'); // loading | ready | saving | failed
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // avoids updating the screen after the user has left it
    api('/profile')
      .then((p) => {
        if (ignore) return;
        const text = (v) => (v === null ? '' : String(v));
        setForm({
          ...p,
          cardLimit: text(p.cardLimit),
          cardBalance: text(p.cardBalance),
          billDueDay: text(p.billDueDay),
          latePayments12m: text(p.latePayments12m),
          applications6m: text(p.applications6m),
          oldestAccountYears: text(p.oldestAccountYears),
        });
        setStatus('ready');
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 404) return setStatus('ready'); // new user, no profile yet
        setError(err.message);
        setStatus('failed');
      });
    return () => { ignore = true; };
  }, []);

  function change(e) {
    const { name, type, checked, value } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setStatus('saving');
    try {
      await api('/profile', {
        method: 'PUT',
        body: {
          ...form,
          cardLimit: form.hasCreditCard ? toNumber(form.cardLimit) : null,
          cardBalance: form.hasCreditCard ? toNumber(form.cardBalance) : null,
          billDueDay: form.hasCreditCard ? toNumber(form.billDueDay) : null,
          latePayments12m: Number(form.latePayments12m),
          applications6m: Number(form.applications6m),
          oldestAccountYears: toNumber(form.oldestAccountYears),
        },
      });
      navigate('/report');
    } catch (err) {
      setError(err.message);
      setStatus('ready');
    }
  }

  if (status === 'loading') return <p>Loading your profile…</p>;
  if (status === 'failed') return <p className="error" role="alert">{error}</p>;

  return (
    <form onSubmit={submit}>
      <h1>Your credit profile</h1>
      <p>Rough answers are fine. Leave a box empty if you are not sure.</p>

      <fieldset>
        <legend>What do you have right now?</legend>
        <Check name="hasCreditCard" label="Credit card" form={form} change={change} />
        <Check name="hasHomeLoan" label="Home loan" form={form} change={change} />
        <Check name="hasOtherLoan" label="Another loan (car, personal, education)" form={form} change={change} />
      </fieldset>

      {form.hasCreditCard && (
        <>
          <label>
            Total limit on all your cards (₹)
            <input name="cardLimit" type="number" min="0" inputMode="numeric" value={form.cardLimit} onChange={change} />
          </label>
          <label>
            Amount you owe on them today (₹)
            <input name="cardBalance" type="number" min="0" inputMode="numeric" value={form.cardBalance} onChange={change} />
          </label>
          <label>
            Day of the month your main card bill is due
            <input name="billDueDay" type="number" min="1" max="31" inputMode="numeric" value={form.billDueDay} onChange={change} />
            <small>For example, 18. We will remind you here 5 days before.</small>
          </label>
        </>
      )}

      <label>
        Late payments in the last 12 months
        <input name="latePayments12m" type="number" min="0" max="100" inputMode="numeric" value={form.latePayments12m} onChange={change} required />
        <small>Count any card bill or EMI paid after its due date</small>
      </label>
      <label>
        Loans or cards you applied for in the last 6 months
        <input name="applications6m" type="number" min="0" max="100" inputMode="numeric" value={form.applications6m} onChange={change} required />
      </label>
      <label>
        Age of your oldest loan or card, in years
        <input name="oldestAccountYears" type="number" min="0" max="100" inputMode="numeric" value={form.oldestAccountYears} onChange={change} />
      </label>

      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={status === 'saving'}>{status === 'saving' ? 'Saving…' : 'Save and see my report'}</button>
    </form>
  );
}

function Check({ name, label, form, change }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} checked={form[name]} onChange={change} />
      {label}
    </label>
  );
}
