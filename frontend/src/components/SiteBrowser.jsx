import { Link } from 'react-router-dom';
import { deleteSite, listSites } from '../api/sites';
import { SITE_STATUSES, canManageSite, formatDate } from '../constants';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import useListParams from '../hooks/useListParams';
import SearchBox from './SearchBox';
import { Badge, ErrorAlert, Pagination, Segmented, Select } from './ui';

const SORTS = [
  ['createdAt:desc', 'Newest first'],
  ['createdAt:asc', 'Oldest first'],
  ['name:asc', 'Name A–Z'],
  ['name:desc', 'Name Z–A'],
  ['city:asc', 'City A–Z'],
];

export default function SiteBrowser({ mine = false }) {
  const { user } = useAuth();
  const { params, setParams } = useListParams({ sort: 'createdAt', order: 'desc' });
  const query = { ...params, mine: mine ? 'true' : undefined, limit: 9 };
  const { data, error, loading, reload } = useAsync(() => listSites(query), [JSON.stringify(query)]);

  const handleDelete = async (site) => {
    if (!window.confirm(`Delete "${site.name}" and all its issues?`)) return;
    try {
      await deleteSite(site.id);
      reload();
    } catch (e) {
      window.alert(e.message);
    }
  };

  const total = data?.meta.total;

  return (
    <>
      <div className="filters">
        <SearchBox
          value={params.search || ''}
          onChange={(search) => setParams({ search })}
          placeholder="Search by name, address or city"
        />
        <input
          type="text"
          className="narrow-input"
          placeholder="City"
          defaultValue={params.city || ''}
          key={params.city || ''}
          onBlur={(e) => e.target.value.trim() !== (params.city || '') && setParams({ city: e.target.value.trim() })}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          aria-label="City"
        />
        <Select
          value={`${params.sort}:${params.order}`}
          onChange={(v) => { const [sort, order] = v.split(':'); setParams({ sort, order }); }}
          options={SORTS}
          aria-label="Sort"
        />
        <Segmented
          name="Status"
          value={params.status || ''}
          onChange={(status) => setParams({ status })}
          options={SITE_STATUSES}
          anyLabel="All"
        />
      </div>

      <ErrorAlert error={error} />
      {loading && !data && <p className="muted">Loading sites…</p>}
      {data && total > 0 && <p className="count">{total} {total === 1 ? 'site' : 'sites'}</p>}
      {data && data.data.length === 0 && (
        <p className="empty">
          {total > 0 ? 'This page is empty.' : 'No sites match these filters.'}{' '}
          {total > 0
            ? <button className="btn" onClick={() => setParams({ page: '' })}>Go to first page</button>
            : user && <Link to="/sites/new">Add a site</Link>}
        </p>
      )}

      <div className={loading ? 'register dim' : 'register'}>
        {data?.data.map((site) => {
          const manage = canManageSite(user, site);
          const issues = site._count.issues;
          return (
            <article key={site.id} className={`row row-${site.status.toLowerCase()}${manage ? ' has-actions' : ''}`}>
              <div className="row-main">
                <Link to={`/sites/${site.id}`} className="row-title">{site.name}</Link>
                <p className="row-place">{[site.address, site.city].filter(Boolean).join(', ') || 'No address'}</p>
                <Badge value={site.status} />
              </div>
              <div className="row-issues">
                <span className="num">{issues}</span>
                <span className="num-label">{issues === 1 ? 'issue' : 'issues'}</span>
              </div>
              <dl className="row-facts">
                <div><dt>Owner</dt><dd>{site.owner.name}</dd></div>
                <div><dt>Added</dt><dd>{formatDate(site.createdAt)}</dd></div>
              </dl>
              {manage && (
                <div className="actions">
                  <Link className="btn" to={`/sites/${site.id}/edit`}>Edit</Link>
                  <button className="btn btn-danger" onClick={() => handleDelete(site)}>Delete</button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <Pagination meta={data?.meta} onPage={(page) => setParams({ page })} />
    </>
  );
}
