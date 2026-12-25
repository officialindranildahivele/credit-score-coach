import { useState } from 'react';
import { api } from '../api';
import Waiting from '../components/Waiting';
import { useApi } from '../useApi';

const IMPACT = { high: 'High impact', medium: 'Medium impact', low: 'Low impact' };
const EFFORT = { easy: 'Easy to do', medium: 'Some effort', hard: 'Takes time' };

export default function Plan(){
  const { data: actions, setData: setActions, error } = useApi('/actions');
  const [saveError, setSaveError] = useState('');
  if (!actions) return <Waiting error={error} />;

  async function toggle(action) {
    setSaveError('');
    try {
      // Send the new status, not "flip it", so a double click does no harm.
      const saved = await api(`/actions/${action.code}`, {
        method: 'PATCH',
        body: { status: action.status === 'done' ? 'todo' : 'done' },
      });
      setActions((list) => list.map((a) => (a.code === saved.code ? saved : a)));
    } catch (err) {
      setSaveError(err.message);
    }
  }

  return (
    <>
      <h1>Your action plan</h1>
      <p>Start at the top. The steps that can help most come first.</p>
      {saveError && <p className="error" role="alert">{saveError}</p>}

      <ol className="plan">
        {actions.map((a) => (
          <li key={a.code} className={a.status}>
            <h2>{a.title}</h2>
            <p>{a.detail}</p>
            <p className="tags">
              <span className={a.impact}>{IMPACT[a.impact]}</span>
              <span>{EFFORT[a.effort]}</span>
            </p>
            <label className="check">
              <input type="checkbox" checked={a.status === 'done'} onChange={() => toggle(a)} />
              Mark as done
            </label>
          </li>
        ))}
      </ol>
    </>
  );
}
