import { Link } from 'react-router-dom';
import { deleteIssue, updateIssue } from '../api/issues';
import { ISSUE_STATUSES, SEVERITIES, canManageIssue, formatDate } from '../constants';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import useListParams from '../hooks/useListParams';
import SearchBox from './SearchBox';
import { Badge, ErrorAlert, Pagination, Segmented, Select } from './ui';

const SORTS = [
  ['createdAt:desc', 'Newest first'],
  ['createdAt:asc', 'Oldest first'],
  ['severity:desc', 'Severity (high first)'],
  ['status:asc', 'Status'],
  ['title:asc', 'Title A–Z'],
];

const SCOPES = [
  ['reported', 'Reported by me'],
  ['mysites', 'On my sites'],
];

export default function IssueList({ fetcher, withScope = false, showSite = false, refreshKey = 0 }) {
  const { user } = useAuth();
  const { params, setParams } = useListParams({ sort: 'createdAt', order: 'desc', scope: 'reported' });
  const query = { ...params, limit: 8 };
  if (!withScope) delete query.scope;
  const { data, error, loading, reload } = useAsync(() => fetcher(query), [JSON.stringify(query), refreshKey]);

  const changeStatus = async (issue, status) => {
    try {
      await updateIssue(issue.id, { status });
      reload();
    } catch (e) {
      window.alert(e.message);
    }
  };

  const remove = async (issue) => {
    if (!window.confirm(`Delete issue "${issue.title}"?`)) return;
    try {
      await deleteIssue(issue.id);
      reload();
    } catch (e) {
      window.alert(e.message);
    }
  };

  const total = data?.meta.total;

  return (
    <>
      <div className="filters">
        {withScope && <Select value={params.scope} onChange={(scope) => setParams({ scope })} options={SCOPES} aria-label="Scope" />}
        <SearchBox value={params.search || ''} onChange={(search) => setParams({ search })} placeholder="Search issues" />
        <Select value={params.severity || ''} onChange={(severity) => setParams({ severity })} options={SEVERITIES} any="Any severity" aria-label="Severity" />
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
          options={ISSUE_STATUSES}
          anyLabel="All"
        />
      </div>

      <ErrorAlert error={error} />
      {loading && !data && <p className="muted">Loading issues…</p>}
      {data && total > 0 && <p className="count">{total} {total === 1 ? 'issue' : 'issues'}</p>}
      {data && data.data.length === 0 && (
        <p className="empty">
          {total > 0 ? 'This page is empty.' : 'No issues match these filters.'}{' '}
          {total > 0 && <button className="btn" onClick={() => setParams({ page: '' })}>Go to first page</button>}
        </p>
      )}

      <ul className={loading ? 'issues dim' : 'issues'}>
        {data?.data.map((issue) => (
          <li key={issue.id} className={`issue sev-${issue.severity.toLowerCase()}`}>
            <div className="issue-top">
              <Link to={`/issues/${issue.id}`} className="issue-title">{issue.title}</Link>
              <span className="marks">
                <Badge value={issue.severity} suffix="severity" />
                <Badge value={issue.status} />
              </span>
            </div>
            {issue.description && <p className="issue-body">{issue.description}</p>}
            <p className="meta">
              {showSite ? <>On <Link to={`/sites/${issue.site.id}`}>{issue.site.name}</Link>, reported</> : 'Reported'} by {issue.author.name} on {formatDate(issue.createdAt)}
            </p>
            {canManageIssue(user, issue) && (
              <div className="actions">
                <Select value={issue.status} onChange={(s) => changeStatus(issue, s)} options={ISSUE_STATUSES} aria-label="Change status" />
                <button className="btn btn-danger" onClick={() => remove(issue)}>Delete</button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <Pagination meta={data?.meta} onPage={(page) => setParams({ page })} />
    </>
  );
}
