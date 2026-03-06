import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Settings as SettingsIcon, Moon, Sun, Monitor, Lock, Save, Palette } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Settings() {
  const { settings, updateSettings } = useAppStore();
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('Password baru tidak cocok!');
      return;
    }
    // In a real app, verify old password and update.
    alert('Password berhasil diubah!');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const colors = [
    { name: 'Hijau Muda', value: '#86efac', class: 'bg-green-300' },
    { name: 'Biru', value: '#93c5fd', class: 'bg-blue-300' },
    { name: 'Ungu', value: '#d8b4fe', class: 'bg-purple-300' },
    { name: 'Merah Muda', value: '#f9a8d4', class: 'bg-pink-300' },
    { name: 'Kuning', value: '#fde047', class: 'bg-yellow-300' },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-emerald-500" />
          Pengaturan Aplikasi
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <Palette className="w-5 h-5 text-blue-500" />
            Tampilan & Tema
          </h3>
          
          <div className="space-y-6">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">Mode Gelap / Terang</label>
              <div className="flex gap-4">
                <button
                  onClick={() => updateSettings({ theme: 'light' })}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all ${
                    settings.theme === 'light' 
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' 
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <Sun className="w-5 h-5" /> Terang
                </button>
                <button
                  onClick={() => updateSettings({ theme: 'dark' })}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all ${
                    settings.theme === 'dark' 
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' 
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <Moon className="w-5 h-5" /> Gelap
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <div className="flex items-center gap-3">
                  <Monitor className="w-5 h-5 text-slate-500" />
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">Cahaya Otomatis</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Sesuaikan dengan sistem perangkat</p>
                  </div>
                </div>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only"
                    checked={settings.autoBrightness}
                    onChange={(e) => updateSettings({ autoBrightness: e.target.checked })}
                  />
                  <div className={`block w-14 h-8 rounded-full transition-colors ${settings.autoBrightness ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                  <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${settings.autoBrightness ? 'transform translate-x-6' : ''}`}></div>
                </div>
              </label>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">Warna Aksen Dasar</label>
              <div className="flex gap-3 flex-wrap">
                {colors.map(color => (
                  <button
                    key={color.value}
                    onClick={() => updateSettings({ baseColor: color.value })}
                    className={`w-12 h-12 rounded-full ${color.class} border-4 transition-transform hover:scale-110 ${
                      settings.baseColor === color.value ? 'border-emerald-500 scale-110 shadow-lg' : 'border-white dark:border-slate-800'
                    }`}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-500" />
            Keamanan Akun
          </h3>
          
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password Saat Ini</label>
              <input 
                type="password" required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Masukkan password lama"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password Baru</label>
              <input 
                type="password" required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Minimal 6 karakter"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Konfirmasi Password Baru</label>
              <input 
                type="password" required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Ulangi password baru"
              />
            </div>
            
            <button 
              type="submit"
              className="w-full mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/30"
            >
              <Save className="w-5 h-5" />
              Simpan Password Baru
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
