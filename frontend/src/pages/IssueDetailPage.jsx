import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteIssue, getIssue } from '../api/issues';
import IssueEditForm from '../components/IssueEditForm';
import { Badge, ErrorAlert } from '../components/ui';
import { canManageIssue, formatDate } from '../constants';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';

export default function IssueDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(() => getIssue(id), [id]);
  const [editing, setEditing] = useState(false);
  const issue = data?.data;

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <><ErrorAlert error={error} /><Link to="/">Back to all sites</Link></>;

  const manage = canManageIssue(user, issue);

  const remove = async () => {
    if (!window.confirm(`Delete issue "${issue.title}"?`)) return;
    try {
      await deleteIssue(issue.id);
      navigate(`/sites/${issue.site.id}`);
    } catch (e) {
      window.alert(e.message);
    }
  };

  return (
    <>
      <Link to={`/sites/${issue.site.id}`} className="back">Back to {issue.site.name}</Link>
      <header className={`site-head sev-${issue.severity.toLowerCase()}`}>
        <div>
          <h1>{issue.title}</h1>
          <div className="marks">
            <Badge value={issue.severity} suffix="severity" />
            <Badge value={issue.status} />
          </div>
          <dl className="facts">
            <div><dt>Site</dt><dd><Link to={`/sites/${issue.site.id}`}>{issue.site.name}</Link></dd></div>
            <div><dt>Reported by</dt><dd>{issue.author.name}</dd></div>
            <div><dt>Reported on</dt><dd>{formatDate(issue.createdAt)}</dd></div>
          </dl>
        </div>
        {manage && !editing && (
          <div className="actions">
            <button className="btn" onClick={() => setEditing(true)}>Edit</button>
            <button className="btn btn-danger" onClick={remove}>Delete</button>
          </div>
        )}
      </header>

      {editing ? (
        <div className="narrow-wide">
          <h2>Edit issue</h2>
          <IssueEditForm
            issue={issue}
            onSaved={() => { setEditing(false); reload(); }}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <>
          <h2>Description</h2>
          <p className="issue-detail-body">{issue.description || 'No description was added.'}</p>
        </>
      )}
    </>
  );
}
