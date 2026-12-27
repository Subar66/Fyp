import { Badge, Card } from '../components/ui.jsx';
import { useHealth } from '../hooks/useHealth.js';

function StatusPill({ ok, label }) {
  return <Badge kind={ok ? 'success' : 'error'}>{label}</Badge>;
}

export default function Home() {
  const { loading, data, error } = useHealth();

  return (
    <div className="stack">
      <section className="stack-tight">
        <h1>Welcome to RallyRank</h1>
        <p className="text-muted">
          Verified pickleball rankings, player discovery, court booking, a shop and communities in
          one app.
        </p>
      </section>

      <Card title="Environment check" className="stack-small">
        {loading && <p className="text-small text-muted">Checking the API...</p>}
        {!loading && (
          <div className="row">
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
          <p className="text-small text-error">
            {error.message}. Is the API running? Try <code>npm run dev</code>.
          </p>
        )}
        {data && data.php === 'down' && (
          <p className="text-small text-warning">
            The PHP service (Book and Shop) is not running. Run <code>npm run db:up</code> to start
            it in Docker.
          </p>
        )}
        {data?.db === 'down' && (
          <p className="text-small text-warning">
            API is up but PostgreSQL is not. Run <code>npm run db:up</code> then{' '}
            <code>npm run db:migrate</code>.
          </p>
        )}
      </Card>
    </div>
  );
}
