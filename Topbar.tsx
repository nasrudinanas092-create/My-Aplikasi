import { useAppStore } from '../store';
import { Sun, Moon, Bell } from 'lucide-react';

export default function Topbar() {
  const { settings, updateSettings, teacherBio } = useAppStore();

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' });
  };

  return (
    <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-6 sticky top-0 z-10 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
          {teacherBio.schoolName || 'Nama Sekolah Belum Diatur'}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors"
        >
          {settings.theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
        <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700">
          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold">
            {teacherBio.teacherName ? teacherBio.teacherName.charAt(0).toUpperCase() : 'G'}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {teacherBio.teacherName || 'Nama Guru'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {teacherBio.nip ? `NIP: ${teacherBio.nip}` : 'Wali Kelas'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
