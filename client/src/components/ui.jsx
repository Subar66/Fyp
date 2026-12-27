// The shared building blocks from docs/style-guide.md. Pages use these instead of their own styles.
// Their styles are in section 5 of index.css.
import { useId } from 'react';

/** variant: primary, secondary or danger */
export function Button({ variant = 'primary', type = 'button', wide = false, ...props }) {
  return (
    <button
      type={type}
      className={`button button-${variant} ${wide ? 'button-wide' : ''}`}
      {...props}
    />
  );
}

export function Field({ label, error, hint, ...props }) {
  const id = useId();
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        className={`field-input ${error ? 'field-input-error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${id}-note` : undefined}
        {...props}
      />
      {note && (
        <p
          id={`${id}-note`}
          className={`field-note text-small ${error ? 'text-error' : 'text-muted'}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}

export function Card({ title, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}

/** kind: error, success or info */
export function Alert({ kind = 'error', children }) {
  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={`alert alert-${kind}`}>
      {children}
    </p>
  );
}

/** kind: neutral, success, warning or error */
export function Badge({ kind = 'neutral', children }) {
  return <span className={`badge badge-${kind}`}>{children}</span>;
}
