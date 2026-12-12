import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteAccount, updateProfile } from '../api/users';
import { ErrorAlert } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');

  const save = async (body, reset) => {
    setError(null);
    setNotice('');
    try {
      const res = await updateProfile(body);
      setUser(res.data);
      reset?.();
      setNotice('Saved.');
    } catch (e) {
      setError(e);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete your account together with all your sites and issues? This cannot be undone.')) return;
    try {
      await deleteAccount();
      navigate('/');
      setUser(null);
    } catch (e) {
      setError(e);
    }
  };

  return (
    <div className="narrow">
      <h1>Profile</h1>
      <p className="muted">{user.email} · {user.role.toLowerCase()}</p>
      <ErrorAlert error={error} />
      {notice && <p className="notice">{notice}</p>}

      <form className="form" onSubmit={(e) => { e.preventDefault(); save({ name }); }}>
        <h3>Display name</h3>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
        <button className="btn btn-primary">Save name</button>
      </form>

      <form
        className="form"
        onSubmit={(e) => { e.preventDefault(); save(passwords, () => setPasswords({ currentPassword: '', newPassword: '' })); }}
      >
        <h3>Change password</h3>
        <input type="password" placeholder="Current password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required autoComplete="current-password" />
        <input type="password" placeholder="New password (min 8)" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required minLength={8} autoComplete="new-password" />
        <button className="btn btn-primary">Change password</button>
      </form>

      <div className="form danger-zone">
        <h3>Delete account</h3>
        <p className="muted">Removes your account, your sites and your issues.</p>
        <button className="btn btn-danger" onClick={remove}>Delete my account</button>
      </div>
    </div>
  );
}
