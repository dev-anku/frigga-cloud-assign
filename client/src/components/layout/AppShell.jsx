import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Skeleton } from '../ui/Skeleton.jsx';
import { MobileTabBar } from './MobileTabBar.jsx';
import { Sidebar } from './Sidebar.jsx';

function PageFallback() {
  return (
    <div>
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      <Skeleton className="mt-8 h-64 w-full" />
    </div>
  );
}

export function AppShell() {
  return (
    <div className="min-h-screen bg-paper">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:border focus:border-line focus:bg-surface focus:px-4 focus:py-2 focus:text-label focus:text-ink focus:shadow-float"
      >
        Skip to content
      </a>
      <Sidebar />
      <main id="main-content" tabIndex={-1} className="md:pl-[220px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-6 md:px-8 md:pb-8 md:pt-8">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}
