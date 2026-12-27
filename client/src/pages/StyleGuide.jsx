import { Alert, Badge, Button, Card, Field } from '../components/ui.jsx';

const COLOURS = [
  ['orange-700', '#c2410c', 'Main button and links'],
  ['orange-600', '#ea580c', 'Logo only'],
  ['stone-800', '#292524', 'Text'],
  ['stone-50', '#fafaf9', 'Page background'],
  ['green-700', '#15803d', 'Success'],
  ['red-700', '#b91c1c', 'Errors, destructive actions'],
];

/** Live version of docs/style-guide.md, built from the real components. */
export default function StyleGuide() {
  return (
    <div className="stack">
      <h1>Style guide</h1>
      <Card title="Colours">
        <ul className="colour-list">
          {COLOURS.map(([name, hex, use]) => (
            <li key={name}>
              <span className="colour-box" style={{ background: `var(--${name})` }} />
              <span>
                <b>{name}</b> {hex}
                <br />
                <span className="text-small text-muted">{use}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Text" className="stack-tight">
        <p className="text-title">Page title, 24px bold</p>
        <p className="text-section">Section title, 18px semibold</p>
        <p>Body text, 16px regular</p>
        <p className="text-small text-muted">Small text and hints, 14px</p>
      </Card>
      <Card title="Buttons">
        <div className="row">
          <Button>Confirm result</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="danger">Dispute</Button>
          <Button disabled>Saving...</Button>
        </div>
      </Card>
      <Card title="Form fields">
        <div className="form-width stack-medium">
          <Field label="Password" type="password" hint="At least 8 characters" />
          <Field label="Email" defaultValue="name@" error="Enter a valid email address" />
        </div>
      </Card>
      <Card title="Messages and status">
        <div className="stack-small">
          <Alert>Email or password is incorrect</Alert>
          <Alert kind="success">Match confirmed</Alert>
          <Alert kind="info">Waiting for your opponent</Alert>
          <div className="row row-tight">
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
