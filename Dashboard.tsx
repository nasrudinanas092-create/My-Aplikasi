import { motion } from 'framer-motion';
import { useAppStore } from '../store';
import { Link } from 'react-router-dom';
import { 
  Users, 
  CalendarCheck, 
  GraduationCap, 
  FileText, 
  Image as ImageIcon,
  Clock,
  BookOpen,
  UserCircle
} from 'lucide-react';

export default function Dashboard() {
  const { teacherBio, students } = useAppStore();

  const quickLinks = [
    { title: 'Data Siswa', icon: Users, path: '/students', color: 'bg-blue-500', count: students.length },
    { title: 'Absen Siswa', icon: CalendarCheck, path: '/attendance', color: 'bg-emerald-500', count: 'Harian' },
    { title: 'Nilai Siswa', icon: GraduationCap, path: '/grades', color: 'bg-purple-500', count: 'Rekap' },
    { title: 'Dokumen AI', icon: FileText, path: '/documents', color: 'bg-amber-500', count: 'Otomatis' },
    { title: 'Media AI', icon: ImageIcon, path: '/media', color: 'bg-rose-500', count: 'Edit' },
  ];

  return (
    <div className="space-y-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Selamat Datang, {teacherBio.teacherName || 'Guru Hebat'}!</h2>
            <p className="text-emerald-50 text-lg opacity-90">
              {teacherBio.motto || 'Mendidik dengan hati, menginspirasi dengan aksi.'}
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4 bg-white/20 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/30">
            <Clock className="w-6 h-6 text-emerald-50" />
            <div className="text-right">
              <p className="text-sm font-medium text-emerald-100">Tahun Ajaran</p>
              <p className="text-lg font-bold">{teacherBio.academicYear || 'Belum Diatur'}</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {quickLinks.map((link, index) => (
          <motion.div
            key={link.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link 
              to={link.path}
              className="block bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 hover:scale-105 transition-transform duration-300"
            >
              <div className={`${link.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg`}>
                <link.icon className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">{link.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{link.count}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-500" />
              Aktivitas Terbaru
            </h3>
            <button className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline">Lihat Semua</button>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Data Siswa Diperbarui</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Hari ini, 08:30 WIB</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Absensi Kelas Selesai</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Kemarin, 14:00 WIB</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <UserCircle className="w-6 h-6 text-emerald-400" />
            Profil Singkat
          </h3>
          <div className="space-y-3 relative z-10">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Nama</p>
              <p className="text-sm font-medium">{teacherBio.teacherName || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Kelas</p>
              <p className="text-sm font-medium">{teacherBio.className || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">NIP</p>
              <p className="text-sm font-medium">{teacherBio.nip || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Sekolah</p>
              <p className="text-sm font-medium">{teacherBio.schoolName || '-'}</p>
            </div>
            <Link to="/teacher" className="mt-4 inline-block w-full py-2 bg-white/10 hover:bg-white/20 rounded-xl text-center text-sm font-medium transition-colors border border-white/10">
              Edit Profil
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
