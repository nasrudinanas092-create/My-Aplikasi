import { Outlet, Navigate } from 'react-router-dom';
import { useAppStore } from '../store';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useEffect } from 'react';

export default function Layout() {
  const isLoggedIn = useAppStore(state => state.isLoggedIn);
  const settings = useAppStore(state => state.settings);

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
