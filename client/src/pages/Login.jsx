import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.js';
import { Alert, Button, Card, Field } from '../components/ui.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from ?? '/account'} replace />;

  async function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(null);
    try {
      await login(form);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <Card className="card-form stack-medium">
      <h1>Log in</h1>
      <form onSubmit={submit} className="stack-medium" noValidate>
        {error && Object.keys(error.fields ?? {}).length === 0 && <Alert>{error.message}</Alert>}
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={error?.fields?.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          error={error?.fields?.password}
        />
        <Button type="submit" wide disabled={busy}>
          {busy ? 'Logging in...' : 'Log in'}
        </Button>
      </form>
      <p className="form-footer text-small">
        New here?{' '}
        <Link to="/register" className="link">
          Create an account
        </Link>
      </p>
    </Card>
  );
}
