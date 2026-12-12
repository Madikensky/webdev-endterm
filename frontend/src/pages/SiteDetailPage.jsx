import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { listSiteIssues } from '../api/issues';
import { deleteSite, getSite } from '../api/sites';
import IssueForm from '../components/IssueForm';
import IssueList from '../components/IssueList';
import { Badge, ErrorAlert } from '../components/ui';
import { canManageSite, formatDate } from '../constants';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';

export default function SiteDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading } = useAsync(() => getSite(id), [id]);
  const [refreshKey, setRefreshKey] = useState(0);
  const site = data?.data;

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <><ErrorAlert error={error} /><Link to="/">Back to all sites</Link></>;

  const remove = async () => {
    if (!window.confirm(`Delete "${site.name}" and all its issues?`)) return;
    try {
      await deleteSite(site.id);
      navigate('/my-sites');
    } catch (e) {
      window.alert(e.message);
    }
  };

  const issues = site._count.issues;

  return (
    <>
      <Link to="/" className="back">All sites</Link>
      <header className={`site-head row-${site.status.toLowerCase()}`}>
        <div>
          <h1>{site.name}</h1>
          <p className="row-place">{[site.address, site.city].filter(Boolean).join(', ') || 'No address'}</p>
          <Badge value={site.status} />
          <dl className="facts">
            <div><dt>Owner</dt><dd>{site.owner.name}</dd></div>
            <div><dt>Added</dt><dd>{formatDate(site.createdAt)}</dd></div>
            <div><dt>Issues</dt><dd>{issues}</dd></div>
          </dl>
        </div>
        {canManageSite(user, site) && (
          <div className="actions">
            <Link className="btn" to={`/sites/${site.id}/edit`}>Edit</Link>
            <button className="btn btn-danger" onClick={remove}>Delete</button>
          </div>
        )}
      </header>

      <h2>Issues</h2>
      <div className="two-col">
        <div>
          <IssueList fetcher={(q) => listSiteIssues(site.id, q)} refreshKey={refreshKey} />
        </div>
        <aside>
          {user ? (
            <IssueForm siteId={site.id} onCreated={() => setRefreshKey((k) => k + 1)} />
          ) : (
            <div className="panel">
              <h3>Spotted a problem?</h3>
              <p className="muted">Log in to report an issue on this site.</p>
              <Link className="btn btn-primary" to="/login" state={{ from: { pathname: `/sites/${site.id}` } }}>Log in</Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
