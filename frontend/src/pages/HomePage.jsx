import { Link } from 'react-router-dom';
import SiteBrowser from '../components/SiteBrowser';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  return (
    <>
      {user ? (
        <div className="page-head">
          <h1>Browse sites</h1>
          <Link className="btn btn-primary" to="/sites/new">New site</Link>
        </div>
      ) : (
        <section className="hero">
          <h1>Follow every building site and the problems reported on it.</h1>
          <p>Browse the public register below. Create an account to add your own sites and report issues.</p>
          <div className="actions">
            <Link className="btn btn-primary" to="/signup">Create account</Link>
            <Link className="btn" to="/login">Log in</Link>
          </div>
        </section>
      )}
      <SiteBrowser />
    </>
  );
}
