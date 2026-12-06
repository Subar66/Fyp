import { NavLink, Outlet } from 'react-router-dom';

const MODULES = [
  { to: '/rank', label: 'Rank' },
  { to: '/play', label: 'Play' },
  { to: '/book', label: 'Book' },
  { to: '/shop', label: 'Shop' },
  { to: '/talk', label: 'Talk' },
  { to: '/admin', label: 'Admin' },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-court text-white">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <NavLink to="/" className="text-xl font-bold tracking-tight">
            Rally<span className="text-brand-500">Rank</span>
          </NavLink>
          <nav className="flex gap-1 text-sm">
            {MODULES.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                className={({ isActive }) =>
                  `rounded px-3 py-1.5 hover:bg-white/10 ${isActive ? 'bg-white/20 font-semibold' : ''}`
                }
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t py-4 text-center text-xs text-slate-500">
        RallyRank prototype - final-year project
      </footer>
    </div>
  );
}
