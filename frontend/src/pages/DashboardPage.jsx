import { Link } from 'react-router-dom';
import { getStats } from '../api/sites';
import { Badge, ErrorAlert } from '../components/ui';
import { SITE_STATUSES, label } from '../constants';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, error, loading } = useAsync(getStats, []);
  const stats = data?.data;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Welcome, {user.name}</h1>
          {stats && (
            <p className="lede">
              You manage {plural(stats.totalSites, 'site', 'sites')} with {plural(stats.openIssues, 'unresolved issue', 'unresolved issues')}.
            </p>
          )}
        </div>
        <Link className="btn btn-primary" to="/sites/new">New site</Link>
      </div>
      <ErrorAlert error={error} />
      {loading && <p className="muted">Loading stats…</p>}
      {stats?.totalSites === 0 && (
        <p className="empty">You have no sites yet. <Link to="/sites/new">Add your first site</Link>.</p>
      )}
      {stats?.totalSites > 0 && (
        <div className="overview">
          <section className="panel">
            <h2>Sites by status</h2>
            <div
              className="bar"
              role="img"
              aria-label={SITE_STATUSES.map((s) => `${stats.sites[s]} ${label(s).toLowerCase()}`).join(', ')}
            >
              {SITE_STATUSES.filter((s) => stats.sites[s] > 0).map((s) => (
                <span key={s} className={`part part-${s.toLowerCase()}`} style={{ flexGrow: stats.sites[s] }} />
              ))}
            </div>
            <ul className="legend">
              {SITE_STATUSES.map((s) => (
                <li key={s}>
                  <Link to={`/my-sites?status=${s}`}>
                    <Badge value={s} />
                    <span className="num">{stats.sites[s]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="panel">
            <h2>Needs attention</h2>
            <p className="big">
              <span className="num num-xl">{stats.openIssues}</span>
              {stats.openIssues === 1 ? 'unresolved issue' : 'unresolved issues'} on your sites
            </p>
            <Link className="btn" to="/issues?scope=mysites&status=OPEN">Review these issues</Link>
          </section>
        </div>
      )}
    </>
  );
}
