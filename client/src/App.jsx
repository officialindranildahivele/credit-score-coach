import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router';
import Auth from './pages/Auth';
import Plan from './pages/Plan';
import Privacy from './pages/Privacy';
import Profile from './pages/Profile';
import Progress from './pages/Progress';
import Report from './pages/Report';
import Savings from './pages/Savings';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => Boolean(localStorage.getItem('token')));
  const [firstScreen, setFirstScreen] = useState('/report');

  // Start every screen at the top, not where the last one was scrolled to.
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  function login(token, isNew) {
    localStorage.setItem('token', token);
    setFirstScreen(isNew ? '/profile' : '/report'); // a new user has no report yet
    setLoggedIn(true);
  }

  function logout() {
    localStorage.removeItem('token');
    setLoggedIn(false);
  }

  return (
    <div className="page">
      <header>
        <Link className="brand" to="/">Credit Score Coach</Link>
        {loggedIn && <button className="link" onClick={logout}>Log out</button>}
      </header>

      <main>
        <Routes>
          <Route path="/" element={loggedIn ? <Navigate to={firstScreen} replace /> : <Auth onLogin={login} />} />
          <Route path="/privacy" element={<Privacy loggedIn={loggedIn} onDeleted={logout} />} />

          {/* Protected: every screen in this group needs a login */}
          <Route element={loggedIn ? <Outlet /> : <Navigate to="/" replace />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/report" element={<Report />} />
            <Route path="/plan" element={<Plan />} />
            <Route path="/savings" element={<Savings />} />
            <Route path="/progress" element={<Progress />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {pathname !== '/privacy' && <footer><Link to="/privacy">Your data and privacy</Link></footer>}

      {loggedIn && (
        <nav aria-label="Main">
          <NavLink to="/report">Report</NavLink>
          <NavLink to="/plan">Plan</NavLink>
          <NavLink to="/savings">Savings</NavLink>
          <NavLink to="/progress">Progress</NavLink>
        </nav>
      )}
    </div>
  );
}
