import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-center">
      <p className="text-meta text-muted">404</p>
      <h1 className="mt-2 text-page text-ink">This page doesn&apos;t exist.</h1>
      <p className="mt-2 text-body text-muted">
        The page you&apos;re looking for may have moved or been deleted.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex h-10 items-center rounded-control bg-pine px-4 font-medium text-white transition-colors hover:opacity-90"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
