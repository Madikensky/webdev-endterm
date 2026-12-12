import { useState } from 'react';
import { createIssue } from '../api/issues';
import { SEVERITIES } from '../constants';
import { ErrorAlert, Select } from './ui';

export default function IssueForm({ siteId, onCreated }) {
  const [values, setValues] = useState({ title: '', description: '', severity: 'LOW' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await createIssue(siteId, {
        title: values.title,
        description: values.description || null,
        severity: values.severity,
      });
      setValues({ title: '', description: '', severity: 'LOW' });
      onCreated();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form form-inline" onSubmit={submit}>
      <h3>Report an issue</h3>
      <ErrorAlert error={error} />
      <input placeholder="Title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} required maxLength={255} />
      <textarea placeholder="Description (optional)" rows={3} value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} maxLength={5000} />
      <div className="inline-fields">
        <Select value={values.severity} onChange={(severity) => setValues({ ...values, severity })} options={SEVERITIES} aria-label="Severity" />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Report issue'}</button>
      </div>
    </form>
  );
}
