// The shared building blocks from docs/style-guide.md. Pages use these instead of their own styles.
import { useId } from 'react';

const BUTTONS = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800',
  secondary: 'border border-slate-400 bg-white text-slate-800 hover:bg-slate-100',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};

export function Button({ variant = 'primary', type = 'button', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`min-h-11 rounded px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${BUTTONS[variant]} ${className}`}
      {...props}
    />
  );
}

export function Field({ label, error, hint, ...props }) {
  const id = useId();
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className={`min-h-11 w-full rounded border bg-white px-3 py-2 ${error ? 'border-red-700' : 'border-slate-500'}`}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${id}-note` : undefined}
        {...props}
      />
      {note && (
        <p
          id={`${id}-note`}
          className={`mt-1 text-sm ${error ? 'text-red-700' : 'text-slate-600'}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}

export function Card({ title, children, className = '' }) {
  return (
    <section className={`rounded border border-slate-300 bg-white p-5 ${className}`}>
      {title && <h2 className="mb-3 text-lg font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

const ALERTS = {
  error: 'border-red-700 bg-red-50 text-red-800',
  success: 'border-brand-700 bg-brand-50 text-brand-800',
  info: 'border-court bg-blue-50 text-court',
};

export function Alert({ kind = 'error', children }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`border-l-4 px-4 py-3 ${ALERTS[kind]}`}
    >
      {children}
    </p>
  );
}

const BADGES = {
  neutral: 'bg-slate-200 text-slate-800',
  success: 'bg-brand-100 text-brand-800',
  warning: 'bg-amber-100 text-amber-900',
  error: 'bg-red-100 text-red-800',
};

export function Badge({ kind = 'neutral', children }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-sm font-medium ${BADGES[kind]}`}>
      {children}
    </span>
  );
}
