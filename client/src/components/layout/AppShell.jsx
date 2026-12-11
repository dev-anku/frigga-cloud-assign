import { Outlet } from 'react-router-dom';
import { MobileTabBar } from './MobileTabBar.jsx';
import { Sidebar } from './Sidebar.jsx';

export function AppShell() {
  return (
    <div className="min-h-screen bg-paper">
      <Sidebar />
      <main className="md:pl-[220px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-6 md:px-8 md:pb-8 md:pt-8">
          <Outlet />
        </div>
      </main>
      <MobileTabBar />
    </div>
  );
}
