import { label } from '../constants';

export function Badge({ value, suffix }) {
  return (
    <span className={`mark mark-${value.toLowerCase()}`}>
      {label(value)}
      {suffix ? ` ${suffix}` : ''}
    </span>
  );
}

export function ErrorAlert({ error }) {
  if (!error) return null;
  return (
    <div className="alert" role="alert">
      <strong>{error.message}</strong>
      {error.details?.length > 0 && (
        <ul>
          {error.details.map((d, i) => (
            <li key={i}>{d.field ? `${d.field}: ` : ''}{d.message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</button>
      <span>Page {meta.page} of {meta.totalPages}</span>
      <button className="btn" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>Next</button>
    </nav>
  );
}

export function Select({ value, onChange, options, any, ...rest }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {any && <option value="">{any}</option>}
      {options.map((o) => {
        const [v, text] = Array.isArray(o) ? o : [o, label(o)];
        return <option key={v} value={v}>{text}</option>;
      })}
    </select>
  );
}

export function Segmented({ value, onChange, options, anyLabel, name }) {
  const items = [['', anyLabel], ...options.map((o) => [o, label(o)])];
  return (
    <div className="segmented" role="group" aria-label={name}>
      {items.map(([v, text]) => (
        <button
          key={v || 'any'}
          type="button"
          className={value === v ? 'seg on' : 'seg'}
          aria-pressed={value === v}
          onClick={() => onChange(v)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
