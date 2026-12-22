import { useState } from 'react';
import Auth from './pages/Auth';
import Profile from './pages/Profile';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => Boolean(localStorage.getItem('token')));

  function login(token) {
    localStorage.setItem('token', token);
    setLoggedIn(true);
  }

  function logout() {
    localStorage.removeItem('token');
    setLoggedIn(false);
  }

  return (
    <div className="page">
      <header>
        <strong>Credit Score Coach</strong>
        {loggedIn && <button className="link" onClick={logout}>Log out</button>}
      </header>
      <main>{loggedIn ? <Profile onExpired={logout} /> : <Auth onLogin={login} />}</main>
    </div>
  );
}
