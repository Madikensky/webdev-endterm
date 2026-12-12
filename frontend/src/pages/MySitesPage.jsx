import { Link } from 'react-router-dom';
import SiteBrowser from '../components/SiteBrowser';

export default function MySitesPage() {
  return (
    <>
      <div className="page-head">
        <h1>My sites</h1>
        <Link className="btn btn-primary" to="/sites/new">New site</Link>
      </div>
      <SiteBrowser mine />
    </>
  );
}
