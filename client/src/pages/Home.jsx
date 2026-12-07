import { useHealth } from '../hooks/useHealth.js';

function StatusPill({ ok, label }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
        ok ? 'bg-brand-100 text-brand-700' : 'bg-red-100 text-red-700'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${ok ? 'bg-brand-600' : 'bg-red-600'}`} />
      {label}
    </span>
  );
}

export default function Home() {
  const { loading, data, error } = useHealth();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold">Welcome to RallyRank</h1>
        <p className="mt-2 text-slate-600">
          Verified pickleball rankings, player discovery, court booking, a shop and communities in
          one app.
        </p>
      </section>

      <section className="rounded-lg border bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Environment check (Task A3)</h2>
        {loading && <p className="mt-3 text-sm text-slate-500">Checking the API...</p>}
        {!loading && (
          <div className="mt-3 flex flex-wrap gap-3">
            <StatusPill ok={Boolean(data)} label={data ? 'API connected' : 'API not reachable'} />
            <StatusPill
              ok={data?.db === 'up'}
              label={data?.db === 'up' ? 'Database connected' : 'Database not connected'}
            />
            <StatusPill
              ok={data?.php === 'up'}
              label={data?.php === 'up' ? 'PHP service connected' : 'PHP service not running'}
            />
          </div>
        )}
        {error && (
          <p className="mt-3 text-sm text-red-700">
            {error.message}. Is the API running? Try <code>npm run dev</code>.
          </p>
        )}
        {data && data.php === 'down' && (
          <p className="mt-3 text-sm text-amber-700">
            The PHP service (Book and Shop) is not running. Run <code>npm run db:up</code> to start
            it in Docker.
          </p>
        )}
        {data?.db === 'down' && (
          <p className="mt-3 text-sm text-amber-700">
            API is up but PostgreSQL is not. Run <code>npm run db:up</code> then{' '}
            <code>npm run db:migrate</code>.
          </p>
        )}
      </section>
    </div>
  );
}
