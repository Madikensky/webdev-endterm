import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ErrorAlert } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const target = from ? `${from.pathname}${from.search || ''}` : '/dashboard';

  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  if (user) return <Navigate to={target} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (isSignup) await signup(values);
      else await login({ email: values.email, password: values.password });
      navigate(target, { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <div className="narrow">
      <h1>{isSignup ? 'Create account' : 'Log in'}</h1>
      <form className="form" onSubmit={submit}>
        <ErrorAlert error={error} />
        {isSignup && <label>Name <input value={values.name} onChange={set('name')} required maxLength={100} autoComplete="name" /></label>}
        <label>Email <input type="email" value={values.email} onChange={set('email')} required autoComplete="email" /></label>
        <label>
          Password
          <input
            type="password"
            value={values.password}
            onChange={set('password')}
            required
            minLength={isSignup ? 8 : undefined}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
          />
          {isSignup && <small className="muted">At least 8 characters.</small>}
        </label>
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}</button>
      </form>
      <p className="muted">
        {isSignup ? <>Already have an account? <Link to="/login" state={location.state}>Log in</Link></>
          : <>No account yet? <Link to="/signup" state={location.state}>Sign up</Link></>}
      </p>
    </div>
  );
}
