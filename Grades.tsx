import { useState } from 'react';
import { useAppStore } from '../store';
import { ALL_SUBJECTS } from '../types';
import { GraduationCap, Download, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Grades() {
  const { students, grades, updateGrade, teacherBio } = useAppStore();
  const [selectedSubject, setSelectedSubject] = useState(ALL_SUBJECTS[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStudentGrade = (studentId: string, subject: string) => {
    const studentGrades = grades.find(g => g.studentId === studentId);
    return studentGrades?.subjects[subject] || { daily1: 0, daily2: 0, daily3: 0, mid: 0, pas: 0, raport: 0 };
  };

  const exportToCSV = () => {
    // Generate CSV data
    const headers = ['Nama Siswa', 'Jenis Kelamin', ...ALL_SUBJECTS, 'Sakit', 'Izin', 'Alpa'];
    
    // We need attendance for the recap
    const { attendance } = useAppStore.getState();
    
    const rows = students.map(student => {
      const studentGrades = grades.find(g => g.studentId === student.id)?.subjects || {};
      const studentAttendance = attendance.find(a => a.studentId === student.id)?.records || {};
      
      let s = 0, i = 0, a = 0;
      Object.values(studentAttendance).forEach(status => {
        if (status === 'S') s++;
        if (status === 'I') i++;
        if (status === 'A') a++;
      });

      const rowData = [
        student.name,
        student.gender,
        ...ALL_SUBJECTS.map(subj => studentGrades[subj]?.raport || 0),
        s, i, a
      ];
      return rowData.join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Nilai_Siswa_${teacherBio.className || 'Kelas'}_${teacherBio.academicYear.replace('/', '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-emerald-500" />
            Nilai Siswa
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelas: {teacherBio.className || '-'} | Tahun Ajaran: {teacherBio.academicYear || '-'}
          </p>
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors shadow-lg shadow-blue-500/20"
          >
            <Download className="w-5 h-5" />
            <span className="hidden sm:inline">Download Data (CSV)</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Pilih Mata Pelajaran</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            >
              {ALL_SUBJECTS.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cari Siswa</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm font-medium">
                <th className="p-4 pl-6 text-left sticky left-0 bg-slate-50 dark:bg-slate-900/50 z-10">Nama Siswa</th>
                <th className="p-4">Harian 1</th>
                <th className="p-4">Harian 2</th>
                <th className="p-4">Harian 3</th>
                <th className="p-4">MID</th>
                <th className="p-4">PAS</th>
                <th className="p-4 pr-6 text-emerald-600 dark:text-emerald-400 font-bold">Raport</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 dark:text-slate-400">
                    Belum ada data siswa.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const grade = getStudentGrade(student.id, selectedSubject);
                  return (
                    <motion.tr 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={student.id}
                      className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group"
                    >
                      <td className="p-4 pl-6 text-left font-medium text-slate-800 dark:text-slate-200 sticky left-0 bg-white dark:bg-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-700/30">
                        {student.name}
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          min="0" max="100"
                          value={grade.daily1 || ''}
                          onChange={(e) => updateGrade(student.id, selectedSubject, 'daily1', parseInt(e.target.value) || 0)}
                          className="w-16 text-center px-2 py-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          min="0" max="100"
                          value={grade.daily2 || ''}
                          onChange={(e) => updateGrade(student.id, selectedSubject, 'daily2', parseInt(e.target.value) || 0)}
                          className="w-16 text-center px-2 py-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          min="0" max="100"
                          value={grade.daily3 || ''}
                          onChange={(e) => updateGrade(student.id, selectedSubject, 'daily3', parseInt(e.target.value) || 0)}
                          className="w-16 text-center px-2 py-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          min="0" max="100"
                          value={grade.mid || ''}
                          onChange={(e) => updateGrade(student.id, selectedSubject, 'mid', parseInt(e.target.value) || 0)}
                          className="w-16 text-center px-2 py-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          min="0" max="100"
                          value={grade.pas || ''}
                          onChange={(e) => updateGrade(student.id, selectedSubject, 'pas', parseInt(e.target.value) || 0)}
                          className="w-16 text-center px-2 py-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded focus:ring-2 focus:ring-emerald-500"
                        />
                      </td>
                      <td className="p-4 pr-6 font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/10">
                        {grade.raport || 0}
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
