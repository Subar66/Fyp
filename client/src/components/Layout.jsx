import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.js';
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

const linkClass = ({ isActive }) =>
  `flex min-h-11 items-center rounded px-3 hover:bg-white/10 ${isActive ? 'bg-white/20 font-semibold' : ''}`;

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
    <div className="flex min-h-screen flex-col">
      <header className="bg-court text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
          <NavLink to="/" className="flex min-h-11 items-center text-xl font-bold">
            RallyRank
          </NavLink>
          <div className="flex text-sm md:order-last">
            {user && (
              <>
                <NavLink to="/account" className={linkClass}>
                  {user.name}
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-11 cursor-pointer rounded px-3 hover:bg-white/10"
                >
                  Log out
                </button>
              </>
            )}
            {!user && !loading && (
              <>
                <NavLink to="/login" className={linkClass}>
                  Log in
                </NavLink>
                <NavLink to="/register" className={linkClass}>
                  Sign up
                </NavLink>
              </>
            )}
          </div>
          <nav aria-label="Main" className="flex w-full flex-wrap text-sm md:w-auto">
            {[...EVERYONE, ...(BY_ROLE[user?.role] ?? [])].map((m) => (
              <NavLink key={m.to} to={m.to} className={linkClass}>
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-8">
        {error && <Alert>{error}</Alert>}
        <Outlet />
      </main>
      <footer className="border-t border-slate-300 py-4 text-center text-sm text-slate-600">
        RallyRank prototype - final-year project
      </footer>
    </div>
  );
}
