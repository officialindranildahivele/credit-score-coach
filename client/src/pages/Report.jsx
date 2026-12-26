import { Link } from 'react-router';
import Waiting from '../components/Waiting';
import Weights from '../components/Weights';
import { useApi } from '../useApi';

const LABELS = { good: 'Good', okay: 'Okay', needs_work: 'Needs work', not_rated: 'Not rated' };

export default function Report() {
  const { data, error } = useApi('/report');
  if (!data) return <Waiting error={error} />;

  const { factors, reminders } = data;
  const count = factors.filter((f) => f.rating === 'needs_work').length;

  return (
    <>
      {reminders.length > 0 && (
        <ul className="reminders" aria-label="Reminders">
          {reminders.map((r) => (
            <li key={r.type}>
              {r.text} {r.type === 'checkin' && <Link to="/progress">Add it now</Link>}
            </li>
          ))}
        </ul>
      )}

      <h1>
        {count === 0
          ? 'Nothing needs urgent work'
          : `${count} of ${factors.length} factors ${count === 1 ? 'needs' : 'need'} work`}
      </h1>
      <p>The lower a weight hangs, the more it can pull your score down.</p>
      <Weights factors={factors} />

      <ul className="factors">
        {factors.map((f) => (
          <li key={f.name}>
            <h2>{f.name}</h2>
            <span className={`rating ${f.rating}`}>{LABELS[f.rating]}</span>
            <p>{f.reason}</p>
          </li>
        ))}
      </ul>

      <Link className="button" to="/plan">See my action plan</Link>
      <p className="note">
        These ratings are estimates from your answers, not a credit bureau's score.
        Checking your own score does not lower it.
      </p>
      <Link to="/profile">Change my answers</Link>
    </>
  );
}
