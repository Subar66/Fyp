import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.js';
import { Alert, Button, Card, Field } from '../components/ui.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/account" replace />;

  async function submit(event) {
    event.preventDefault();
    const { confirm, ...form } = Object.fromEntries(new FormData(event.currentTarget));
    if (confirm !== form.password) {
      setErrors({ confirm: 'The passwords do not match' });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await register(form);
    } catch (err) {
      if (err.status === 409) setErrors({ email: err.message });
      else if (Object.keys(err.fields ?? {}).length > 0) setErrors(err.fields);
      else setErrors({ general: err.message });
      setBusy(false);
    }
  }

  return (
    <Card className="card-form stack-medium">
      <h1>Create an account</h1>
      <form onSubmit={submit} className="stack-medium" noValidate>
        {errors.general && <Alert>{errors.general}</Alert>}
        <Field label="Full name" name="name" autoComplete="name" error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password}
        />
        <Field
          label="Confirm password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          error={errors.confirm}
        />
        <Button type="submit" wide disabled={busy}>
          {busy ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
      <p className="form-footer text-small">
        Already have an account?{' '}
        <Link to="/login" className="link">
          Log in
        </Link>
      </p>
    </Card>
  );
}
