import { Link } from 'react-router';

// What a screen shows before it has data: still loading, no profile yet, or a real error.
export default function Waiting({ error }) {
  if (!error) return <p role="status">Loading…</p>;

  if (error.status === 404) {
    return (
      <section className="card">
        <h1>Start with your credit profile</h1>
        <p>It takes about 2 minutes. Your report, plan and progress are built from it.</p>
        <Link className="button" to="/profile">Fill in my profile</Link>
      </section>
    );
  }

  return (
    <section className="card">
      <p className="error" role="alert">{error.message}</p>
      <button onClick={() => window.location.reload()}>Try again</button>
    </section>
  );
}
