import { Link, useNavigate, useParams } from 'react-router-dom';
import { createSite, getSite, updateSite } from '../api/sites';
import SiteForm from '../components/SiteForm';
import { ErrorAlert } from '../components/ui';
import { canManageSite } from '../constants';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';

export default function SiteFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading } = useAsync(() => (editing ? getSite(id) : Promise.resolve(null)), [id]);

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <ErrorAlert error={error} />;
  const site = data?.data;
  if (editing && !canManageSite(user, site)) {
    return <><p className="alert">You can only edit your own sites.</p><Link to={`/sites/${id}`}>← Back</Link></>;
  }

  const save = async (values) => {
    const res = editing ? await updateSite(id, values) : await createSite(values);
    navigate(`/sites/${res.data.id}`);
  };

  return (
    <div className="narrow">
      <h1>{editing ? 'Edit site' : 'New site'}</h1>
      <SiteForm initial={site} submitLabel={editing ? 'Save changes' : 'Create site'} onSubmit={save} />
    </div>
  );
}
