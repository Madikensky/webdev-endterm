import { useState } from 'react';
import { SITE_STATUSES } from '../constants';
import { ErrorAlert, Select } from './ui';

export default function SiteForm({ initial, submitLabel, onSubmit }) {
  const [values, setValues] = useState({
    name: initial?.name || '',
    address: initial?.address || '',
    city: initial?.city || '',
    status: initial?.status || 'ACTIVE',
  });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit({
        name: values.name,
        address: values.address || null,
        city: values.city || null,
        status: values.status,
      });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <ErrorAlert error={error} />
      <label>Name <input value={values.name} onChange={set('name')} required maxLength={255} /></label>
      <label>Address <input value={values.address} onChange={set('address')} maxLength={500} /></label>
      <label>City <input value={values.city} onChange={set('city')} maxLength={100} /></label>
      <label>
        Status
        <Select value={values.status} onChange={(status) => setValues({ ...values, status })} options={SITE_STATUSES} />
      </label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
