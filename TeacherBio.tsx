import React, { useState } from 'react';
import { useAppStore } from '../store';
import { UserCircle, Save, Upload, Camera } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TeacherBio() {
  const { teacherBio, updateTeacherBio } = useAppStore();
  const [formData, setFormData] = useState(teacherBio);
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateTeacherBio(formData);
    setIsEditing(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, schoolLogo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <UserCircle className="w-6 h-6 text-emerald-500" />
          Biodata Guru
        </h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-emerald-500/20"
          >
            Edit Biodata
          </button>
        )}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700"
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-full md:w-1/3 flex flex-col items-center space-y-4">
              <div className="relative group">
                <div className="w-40 h-40 rounded-3xl bg-slate-100 dark:bg-slate-700 border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden flex items-center justify-center">
                  {formData.schoolLogo ? (
                    <img src={formData.schoolLogo} alt="Logo Sekolah" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-12 h-12 text-slate-300 dark:text-slate-500" />
                  )}
                </div>
                {isEditing && (
                  <label className="absolute bottom-2 right-2 p-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl cursor-pointer shadow-lg transition-transform hover:scale-105">
                    <Upload className="w-5 h-5" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                  </label>
                )}
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Logo Sekolah</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Format: JPG, PNG</p>
              </div>
            </div>

            <div className="w-full md:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Nama Sekolah</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.schoolName}
                  onChange={e => setFormData({...formData, schoolName: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Contoh: SD Negeri 1 Nusantara"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Nama Lengkap Guru (beserta gelar)</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.teacherName}
                  onChange={e => setFormData({...formData, teacherName: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Contoh: Nasrudin, S.Pd"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">NIP</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.nip}
                  onChange={e => setFormData({...formData, nip: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Nomor Induk Pegawai"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tempat, Tanggal Lahir</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.birthPlaceDate}
                  onChange={e => setFormData({...formData, birthPlaceDate: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Contoh: Jakarta, 17 Agustus 1990"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">No. Kontak / WhatsApp</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.contact}
                  onChange={e => setFormData({...formData, contact: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="0812xxxx"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                <input 
                  type="email" 
                  disabled={!isEditing}
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="guru@sekolah.com"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Alamat Lengkap</label>
                <textarea 
                  disabled={!isEditing}
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  rows={3}
                  placeholder="Alamat tempat tinggal"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Motto Hidup</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.motto}
                  onChange={e => setFormData({...formData, motto: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Kata-kata mutiara atau prinsip mengajar"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Titi Mangsa (Tempat, Tanggal untuk Dokumen)</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.titiMangsa}
                  onChange={e => setFormData({...formData, titiMangsa: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Contoh: Jakarta, 15 Juli 2023"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tahun Ajaran</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.academicYear}
                  onChange={e => setFormData({...formData, academicYear: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Contoh: 2023/2024"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Kelas</label>
                <input 
                  type="text" 
                  disabled={!isEditing}
                  value={formData.className}
                  onChange={e => setFormData({...formData, className: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  placeholder="Contoh: X MIPA 1"
                />
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end gap-4 pt-6 border-t border-slate-200 dark:border-slate-700">
              <button 
                type="button"
                onClick={() => {
                  setFormData(teacherBio);
                  setIsEditing(false);
                }}
                className="px-6 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium transition-colors"
              >
                Batal
              </button>
              <button 
                type="submit"
                className="flex items-center gap-2 px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-emerald-500/20"
              >
                <Save className="w-5 h-5" />
                Simpan Perubahan
              </button>
            </div>
          )}
        </form>
      </motion.div>
    </div>
  );
}
