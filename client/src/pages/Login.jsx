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
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Log in</h1>
      <form onSubmit={submit} className="space-y-4" noValidate>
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
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Logging in...' : 'Log in'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        New here?{' '}
        <Link to="/register" className="font-medium text-court underline">
          Create an account
        </Link>
      </p>
    </Card>
  );
}
