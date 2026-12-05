import { Link } from 'react-router-dom';
import '../styles/pages/NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <main className="not-found">
      <p className="not-found__code">404</p>
      <h1 className="not-found__title">Page not found</h1>
      <p className="not-found__text">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn btn--primary">
        Go to homepage
      </Link>
    </main>
  );
}
