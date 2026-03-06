import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  GraduationCap, 
  UserCircle, 
  FileText, 
  Settings, 
  LogOut,
  Image as ImageIcon,
  Calendar as CalendarIcon,
  ClipboardList
} from 'lucide-react';
import { useAppStore } from '../store';

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/students', icon: Users, label: 'Data Siswa' },
  { path: '/attendance', icon: CalendarCheck, label: 'Absen Siswa' },
  { path: '/grades', icon: GraduationCap, label: 'Nilai Siswa' },
  { path: '/calendar', icon: CalendarIcon, label: 'Kalender Akademik' },
  { path: '/teacher', icon: UserCircle, label: 'Biodata Guru' },
  { path: '/documents', icon: FileText, label: 'Dokumen AI' },
  { path: '/assessment', icon: ClipboardList, label: 'Soal & Asesmen AI' },
  { path: '/media', icon: ImageIcon, label: 'Edit Media AI' },
  { path: '/settings', icon: Settings, label: 'Pengaturan' },
];

export default function Sidebar() {
  const location = useLocation();
  const logout = useAppStore(state => state.logout);

  return (
    <div className="w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 h-screen sticky top-0 flex flex-col transition-colors duration-300">
      <div className="p-6">
        <h1 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 leading-tight">
          ADMINISTRASI<br />WALI KELAS
        </h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative ${
                isActive 
                  ? 'text-emerald-700 dark:text-emerald-300 font-medium' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-sidebar"
                  className="absolute inset-0 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon className="w-5 h-5 relative z-10" />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}
