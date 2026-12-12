import { useState } from 'react';
import { updateIssue } from '../api/issues';
import { ISSUE_STATUSES, SEVERITIES } from '../constants';
import { ErrorAlert, Select } from './ui';

export default function IssueEditForm({ issue, onSaved, onCancel }) {
  const [values, setValues] = useState({
    title: issue.title,
    description: issue.description || '',
    severity: issue.severity,
    status: issue.status,
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await updateIssue(issue.id, {
        title: values.title,
        description: values.description || null,
        severity: values.severity,
        status: values.status,
      });
      onSaved();
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <ErrorAlert error={error} />
      <label>Title <input value={values.title} onChange={set('title')} required maxLength={255} /></label>
      <label>Description <textarea value={values.description} onChange={set('description')} rows={5} maxLength={5000} /></label>
      <div className="inline-fields">
        <label>
          Severity
          <Select value={values.severity} onChange={(severity) => setValues({ ...values, severity })} options={SEVERITIES} />
        </label>
        <label>
          Status
          <Select value={values.status} onChange={(status) => setValues({ ...values, status })} options={ISSUE_STATUSES} />
        </label>
      </div>
      <div className="actions">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
