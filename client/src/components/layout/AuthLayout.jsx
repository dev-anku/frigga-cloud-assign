import { Route } from 'lucide-react';

export function AuthLayout({ title, description, children, footer }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-pine text-white">
            <Route className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-page text-ink">{title}</h1>
          {description && <p className="mt-2 text-body text-muted">{description}</p>}
        </div>
        <div className="rounded-panel border border-line bg-surface p-6">{children}</div>
        {footer && <div className="mt-6 text-center text-body text-muted">{footer}</div>}
      </div>
    </main>
  );
}
