import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store';
import { Student } from '../types';
import { Plus, Search, Edit2, Trash2, X, Save, Download, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function Students() {
  const { students, addStudent, updateStudent, deleteStudent, teacherBio } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Student>>({
    name: '',
    gender: 'L',
    className: teacherBio.className || '',
    nik: '',
    noKk: '',
    fatherName: '',
    fatherNik: '',
    motherName: '',
    motherNik: '',
    fatherJob: '',
    motherJob: '',
    hobby: '',
    ambition: '',
    address: '',
    height: undefined,
    weight: undefined,
    headCircumference: undefined,
    parentsIncome: ''
  });

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData(student);
    } else {
      setEditingStudent(null);
      setFormData({ name: '', gender: 'L', className: teacherBio.className || '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.gender) return;

    if (editingStudent) {
      updateStudent(editingStudent.id, formData as Student);
    } else {
      addStudent({
        ...formData,
        id: Date.now().toString(),
      } as Student);
    }
    handleCloseModal();
  };

  const exportToExcel = () => {
    const dataToExport = students.map((s, index) => ({
      'No': index + 1,
      'Nama Lengkap': s.name,
      'L/P': s.gender,
      'Kelas': s.className || '',
      'NIK': s.nik || '',
      'No KK': s.noKk || '',
      'Nama Ayah': s.fatherName || '',
      'NIK Ayah': s.fatherNik || '',
      'Pekerjaan Ayah': s.fatherJob || '',
      'Nama Ibu': s.motherName || '',
      'NIK Ibu': s.motherNik || '',
      'Pekerjaan Ibu': s.motherJob || '',
      'Penghasilan Per Bulan': s.parentsIncome || '',
      'Alamat': s.address || '',
      'Hobi': s.hobby || '',
      'Cita-cita': s.ambition || '',
      'Tinggi Badan (cm)': s.height || '',
      'Berat Badan (kg)': s.weight || '',
      'Lingkar Kepala (cm)': s.headCircumference || ''
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Siswa");
    XLSX.writeFile(wb, `Data_Siswa_${teacherBio.className || 'Kelas'}_${teacherBio.academicYear.replace('/', '-')}.xlsx`);
  };

  const importFromExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        data.forEach((row) => {
          if (row['Nama Lengkap']) {
            addStudent({
              id: Date.now().toString() + Math.random().toString(36).substring(7),
              name: row['Nama Lengkap'],
              gender: row['L/P'] === 'P' ? 'P' : 'L',
              className: row['Kelas'] || teacherBio.className || '',
              nik: row['NIK']?.toString() || '',
              noKk: row['No KK']?.toString() || '',
              fatherName: row['Nama Ayah'] || '',
              fatherNik: row['NIK Ayah']?.toString() || '',
              fatherJob: row['Pekerjaan Ayah'] || '',
              motherName: row['Nama Ibu'] || '',
              motherNik: row['NIK Ibu']?.toString() || '',
              motherJob: row['Pekerjaan Ibu'] || '',
              parentsIncome: row['Penghasilan Per Bulan']?.toString() || '',
              address: row['Alamat'] || '',
              hobby: row['Hobi'] || '',
              ambition: row['Cita-cita'] || '',
              height: parseInt(row['Tinggi Badan (cm)']) || undefined,
              weight: parseInt(row['Berat Badan (kg)']) || undefined,
              headCircumference: parseInt(row['Lingkar Kepala (cm)']) || undefined,
            });
          }
        });
        alert('Data berhasil diimpor!');
      } catch (error) {
        console.error(error);
        alert('Gagal mengimpor data. Pastikan format file benar.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Data Siswa</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kelas: {teacherBio.className || '-'} | Tahun Ajaran: {teacherBio.academicYear || '-'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama siswa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            />
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-xl transition-colors"
            title="Import dari Excel"
          >
            <Upload className="w-5 h-5" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={importFromExcel}
          />
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl transition-colors shadow-lg shadow-blue-500/20"
            title="Export ke Excel"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Tambah Siswa</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm font-medium">
                <th className="p-4 pl-6">No</th>
                <th className="p-4">Nama Lengkap</th>
                <th className="p-4">L/P</th>
                <th className="p-4">Kelas</th>
                <th className="p-4">Nama Orang Tua</th>
                <th className="p-4">Alamat</th>
                <th className="p-4 pr-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400">
                    Belum ada data siswa.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={student.id}
                    className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                  >
                    <td className="p-4 pl-6 text-slate-600 dark:text-slate-400">{index + 1}</td>
                    <td className="p-4 font-medium text-slate-800 dark:text-slate-200">{student.name}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{student.gender}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{student.className || '-'}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">
                      {student.fatherName || student.motherName || '-'}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 truncate max-w-xs">
                      {student.address || '-'}
                    </td>
                    <td className="p-4 pr-6 flex justify-end gap-2">
                      <button 
                        onClick={() => handleOpenModal(student)}
                        className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm('Hapus data siswa ini?')) {
                            deleteStudent(student.id);
                          }
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {editingStudent ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
                </h3>
                <button onClick={handleCloseModal} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1">
                <form id="student-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Nama Lengkap *</label>
                      <input 
                        type="text" 
                        required
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Jenis Kelamin *</label>
                      <select 
                        required
                        value={formData.gender}
                        onChange={e => setFormData({...formData, gender: e.target.value as 'L' | 'P'})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="L">Laki-laki</option>
                        <option value="P">Perempuan</option>
                      </select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Kelas</label>
                      <input 
                        type="text" 
                        value={formData.className || ''}
                        onChange={e => setFormData({...formData, className: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">NIK Siswa</label>
                      <input 
                        type="text" 
                        value={formData.nik || ''}
                        onChange={e => setFormData({...formData, nik: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">No KK</label>
                      <input 
                        type="text" 
                        value={formData.noKk || ''}
                        onChange={e => setFormData({...formData, noKk: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    
                    {/* Optional Fields */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Nama Ayah</label>
                      <input 
                        type="text" 
                        value={formData.fatherName || ''}
                        onChange={e => setFormData({...formData, fatherName: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">NIK Ayah</label>
                      <input 
                        type="text" 
                        value={formData.fatherNik || ''}
                        onChange={e => setFormData({...formData, fatherNik: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Pekerjaan Ayah</label>
                      <input 
                        type="text" 
                        value={formData.fatherJob || ''}
                        onChange={e => setFormData({...formData, fatherJob: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Nama Ibu</label>
                      <input 
                        type="text" 
                        value={formData.motherName || ''}
                        onChange={e => setFormData({...formData, motherName: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">NIK Ibu</label>
                      <input 
                        type="text" 
                        value={formData.motherNik || ''}
                        onChange={e => setFormData({...formData, motherNik: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Pekerjaan Ibu</label>
                      <input 
                        type="text" 
                        value={formData.motherJob || ''}
                        onChange={e => setFormData({...formData, motherJob: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Penghasilan Per Bulan</label>
                      <input 
                        type="text" 
                        value={formData.parentsIncome || ''}
                        onChange={e => setFormData({...formData, parentsIncome: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                        placeholder="Contoh: Rp 3.000.000"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Hobi</label>
                      <input 
                        type="text" 
                        value={formData.hobby || ''}
                        onChange={e => setFormData({...formData, hobby: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Cita-cita</label>
                      <input 
                        type="text" 
                        value={formData.ambition || ''}
                        onChange={e => setFormData({...formData, ambition: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Alamat</label>
                      <textarea 
                        value={formData.address || ''}
                        onChange={e => setFormData({...formData, address: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tinggi Badan (cm)</label>
                      <input 
                        type="number" 
                        value={formData.height || ''}
                        onChange={e => setFormData({...formData, height: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Berat Badan (kg)</label>
                      <input 
                        type="number" 
                        value={formData.weight || ''}
                        onChange={e => setFormData({...formData, weight: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Lingkar Kepala (cm)</label>
                      <input 
                        type="number" 
                        value={formData.headCircumference || ''}
                        onChange={e => setFormData({...formData, headCircumference: parseInt(e.target.value)})}
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </form>
              </div>
              
              <div className="p-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4 bg-slate-50 dark:bg-slate-900/50">
                <button 
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 font-medium transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  form="student-form"
                  className="flex items-center gap-2 px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-emerald-500/20"
                >
                  <Save className="w-4 h-4" />
                  Simpan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
