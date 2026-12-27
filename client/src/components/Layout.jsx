import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.js';
import Logo from './Logo.jsx';
import { Alert } from './ui.jsx';

const EVERYONE = [
  { to: '/rank', label: 'Rank' },
  { to: '/play', label: 'Play' },
  { to: '/book', label: 'Book' },
  { to: '/shop', label: 'Shop' },
  { to: '/talk', label: 'Talk' },
];

// One extra item for each role that has its own area.
const BY_ROLE = {
  venue_manager: [{ to: '/manage/venue', label: 'My venue' }],
  seller: [{ to: '/manage/shop', label: 'My shop' }],
  admin: [{ to: '/admin', label: 'Admin' }],
};

export default function Layout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  async function handleLogout() {
    setError(null);
    try {
      await logout();
      navigate('/login');
    } catch {
      setError('You are still logged in, because the server could not be reached. Try again.');
    }
  }

  return (
    <div className="page">
      <header className="site-header">
        <div className="header-bar">
          <NavLink to="/" className="logo">
            <Logo />
            RallyRank
          </NavLink>
          <div className="account-nav">
            {user && (
              <>
                <NavLink to="/account" className="nav-link">
                  {user.name}
                </NavLink>
                <button type="button" onClick={handleLogout} className="nav-link">
                  Log out
                </button>
              </>
            )}
            {!user && !loading && (
              <>
                <NavLink to="/login" className="nav-link">
                  Log in
                </NavLink>
                <NavLink to="/register" className="nav-link">
                  Sign up
                </NavLink>
              </>
            )}
          </div>
          <nav aria-label="Main" className="main-nav">
            {[...EVERYONE, ...(BY_ROLE[user?.role] ?? [])].map((m) => (
              <NavLink key={m.to} to={m.to} className="nav-link">
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="content stack">
        {error && <Alert>{error}</Alert>}
        <Outlet />
      </main>
      <footer className="site-footer">RallyRank prototype - final-year project</footer>
    </div>
  );
}
