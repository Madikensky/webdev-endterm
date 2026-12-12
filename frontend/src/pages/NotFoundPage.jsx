import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="center">
      <h1>404</h1>
      <p className="muted">That page does not exist.</p>
      <Link to="/">← Back to sites</Link>
    </div>
  );
}
