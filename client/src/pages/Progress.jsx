import { Link } from 'react-router';
import Waiting from '../components/Waiting';
import { countDone } from '../lib/progress';
import { useApi } from '../useApi';

export default function Progress() {
  const { data: actions, error } = useApi('/actions');
  if (!actions) return <Waiting error={error} />;

  const done = countDone(actions);
  const next = actions.find((a) => a.status === 'todo');

  return (
    <>
      <h1>{done} of {actions.length} steps done</h1>
      <progress value={done} max={actions.length} aria-label="Steps done" />

      {next ? (
        <section className="card">
          <h2>Your next step</h2>
          <p>{next.title}</p>
          <Link className="button" to="/plan">Open my plan</Link>
        </section>
      ) : (
        <p>You have finished your plan. Update your profile when something changes, and we will check it again.</p>
      )}

      {done > 0 && (
        <section>
          <h2>Finished</h2>
          <ul>
            {actions.filter((a) => a.status === 'done').map((a) => <li key={a.code}>{a.title}</li>)}
          </ul>
        </section>
      )}
    </>
  );
}
