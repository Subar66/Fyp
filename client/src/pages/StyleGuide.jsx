import { Alert, Badge, Button, Card, Field } from '../components/ui.jsx';

const COLOURS = [
  ['court', 'bg-court', '#1e3a8a', 'Header and links'],
  ['brand-700', 'bg-brand-700', '#15803d', 'Main button, success'],
  ['red-700', 'bg-red-700', '#b91c1c', 'Errors, destructive actions'],
  ['slate-800', 'bg-slate-800', '#1e293b', 'Text'],
  ['slate-50', 'bg-slate-50', '#f8fafc', 'Page background'],
];

/** Live version of docs/style-guide.md, built from the real components. */
export default function StyleGuide() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Style guide</h1>
      <Card title="Colours">
        <ul className="grid gap-3 sm:grid-cols-2">
          {COLOURS.map(([name, className, hex, use]) => (
            <li key={name} className="flex items-center gap-3">
              <span className={`h-11 w-11 shrink-0 rounded border border-slate-300 ${className}`} />
              <span>
                <b>{name}</b> {hex}
                <br />
                <span className="text-sm text-slate-600">{use}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Text">
        <p className="text-2xl font-bold">Page title, 24px bold</p>
        <p className="mt-2 text-lg font-semibold">Section title, 18px semibold</p>
        <p className="mt-2">Body text, 16px regular</p>
        <p className="mt-2 text-sm text-slate-600">Small text and hints, 14px</p>
      </Card>
      <Card title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Confirm result</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="danger">Dispute</Button>
          <Button disabled>Saving...</Button>
        </div>
      </Card>
      <Card title="Form fields">
        <div className="max-w-md space-y-4">
          <Field label="Password" type="password" hint="At least 8 characters" />
          <Field label="Email" defaultValue="name@" error="Enter a valid email address" />
        </div>
      </Card>
      <Card title="Messages and status">
        <div className="space-y-3">
          <Alert>Email or password is incorrect</Alert>
          <Alert kind="success">Match confirmed</Alert>
          <Alert kind="info">Waiting for your opponent</Alert>
          <div className="flex flex-wrap gap-2">
            <Badge>Voided</Badge>
            <Badge kind="success">Confirmed</Badge>
            <Badge kind="warning">Pending</Badge>
            <Badge kind="error">Disputed</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}
