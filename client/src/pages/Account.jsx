import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { ROLE_LABELS, useAuth } from '../auth/AuthContext.js';
import { Badge, Card } from '../components/ui.jsx';

// Each area is protected by the API itself, so this table shows real server answers.
const AREAS = [
  { path: '/auth/me', label: 'My account', service: 'Node' },
  { path: '/book/manage', label: 'Venue management', service: 'PHP' },
  { path: '/shop/manage', label: 'Shop management', service: 'PHP' },
  { path: '/admin', label: 'Administration', service: 'Node' },
];

/** 501 means the role was accepted, but the feature itself comes in a later sprint. */
function describe(status) {
  if (status === 200 || status === 501) return { kind: 'success', text: 'Allowed' };
  if (status === 401 || status === 403) return { kind: 'error', text: `Blocked (${status})` };
  return { kind: 'warning', text: 'Not available' };
}

function AccessTable() {
  const [results, setResults] = useState({});

  useEffect(() => {
    let cancelled = false;
    for (const { path } of AREAS) {
      api(path)
        .then(() => 200)
        .catch((err) => err.status ?? 0)
        .then((status) => !cancelled && setResults((old) => ({ ...old, [path]: status })));
    }
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <table>
      <thead>
        <tr>
          <th>Area</th>
          <th>Checked by</th>
          <th>Your access</th>
        </tr>
      </thead>
      <tbody>
        {AREAS.map(({ path, label, service }) => {
          const result = path in results ? describe(results[path]) : null;
          return (
            <tr key={path}>
              <td>{label}</td>
              <td>{service}</td>
              <td>{result ? <Badge kind={result.kind}>{result.text}</Badge> : 'Checking...'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function Account() {
  const { user } = useAuth();
  return (
    <div className="stack">
      <h1>My account</h1>
      <Card>
        <dl className="details">
          <dt className="text-muted">Name</dt>
          <dd>{user.name}</dd>
          <dt className="text-muted">Email</dt>
          <dd>{user.email}</dd>
          <dt className="text-muted">Role</dt>
          <dd>{ROLE_LABELS[user.role]}</dd>
        </dl>
      </Card>
      <Card title="What your role can open">
        <AccessTable key={user.id} />
      </Card>
    </div>
  );
}
