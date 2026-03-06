import React, { useState, useRef } from 'react';
import { useAppStore } from '../store';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend } from 'date-fns';
import { id } from 'date-fns/locale';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Eye, EyeOff, Download, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as XLSX from 'xlsx';

export default function Attendance() {
  const { students, attendance, updateAttendance, teacherBio } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const getAttendanceStatus = (studentId: string, date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const studentRecord = attendance.find(a => a.studentId === studentId);
    return studentRecord?.records[dateStr] || '.';
  };

  const handleStatusChange = (studentId: string, date: Date, status: 'S' | 'I' | 'A' | '.') => {
    updateAttendance(studentId, format(date, 'yyyy-MM-dd'), status);
  };

  const getRecap = (studentId: string) => {
    const studentRecord = attendance.find(a => a.studentId === studentId);
    let s = 0, i = 0, a = 0;
    
    if (studentRecord) {
      daysInMonth.forEach(date => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const status = studentRecord.records[dateStr];
        if (status === 'S') s++;
        if (status === 'I') i++;
        if (status === 'A') a++;
      });
    }
    return { s, i, a };
  };

  const exportToExcel = () => {
    const dataToExport = students.map((student, index) => {
      const row: any = {
        'No': index + 1,
        'Nama Siswa': student.name,
      };
      
      daysInMonth.forEach(date => {
        if (!isWeekend(date)) {
          const dateStr = format(date, 'yyyy-MM-dd');
          row[format(date, 'd')] = getAttendanceStatus(student.id, date);
        }
      });

      const recap = getRecap(student.id);
      row['Sakit'] = recap.s;
      row['Izin'] = recap.i;
      row['Alpa'] = recap.a;

      return row;
    });

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Absensi_${format(currentDate, 'MMM_yyyy')}`);
    XLSX.writeFile(wb, `Absensi_${teacherBio.className || 'Kelas'}_${format(currentDate, 'MMMM_yyyy')}.xlsx`);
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
          const studentName = row['Nama Siswa'];
          const student = students.find(s => s.name === studentName);
          if (student) {
            daysInMonth.forEach(date => {
              if (!isWeekend(date)) {
                const dayKey = format(date, 'd');
                if (row[dayKey]) {
                  const status = row[dayKey];
                  if (['S', 'I', 'A', '.'].includes(status)) {
                    updateAttendance(student.id, format(date, 'yyyy-MM-dd'), status as 'S' | 'I' | 'A' | '.');
                  }
                }
              }
            });
          }
        });
        alert('Data absensi berhasil diimpor!');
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
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-emerald-500" />
            Absensi Siswa
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelas: {teacherBio.className || '-'} | Tahun Ajaran: {teacherBio.academicYear || '-'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-xl transition-colors"
            title="Import dari Excel"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline text-sm font-medium">Import</span>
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
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline text-sm font-medium">Export</span>
          </button>
          <button
            onClick={() => setShowCalendar(!showCalendar)}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            {showCalendar ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="text-sm font-medium">{showCalendar ? 'Sembunyikan' : 'Tampilkan'}</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showCalendar && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden"
          >
            <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 capitalize">
                {format(currentDate, 'MMMM yyyy', { locale: id })}
              </h3>
              <div className="flex items-center gap-2">
                <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="p-3 text-left border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium sticky left-0 bg-white dark:bg-slate-800 z-10 min-w-[200px]">
                      Nama Siswa
                    </th>
                    {daysInMonth.map(date => (
                      <th 
                        key={date.toString()} 
                        className={`p-2 border-b border-slate-200 dark:border-slate-700 font-medium min-w-[40px] ${
                          isWeekend(date) ? 'text-red-500 dark:text-red-400 bg-red-50/50 dark:bg-red-900/10' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <span className="text-xs opacity-70">{format(date, 'EEEEEE', { locale: id })}</span>
                          <span>{format(date, 'd')}</span>
                        </div>
                      </th>
                    ))}
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium min-w-[50px]">S</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium min-w-[50px]">I</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium min-w-[50px]">A</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => {
                    const recap = getRecap(student.id);
                    return (
                      <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group">
                        <td className="p-3 text-left border-b border-slate-100 dark:border-slate-700/50 font-medium text-slate-800 dark:text-slate-200 sticky left-0 bg-white dark:bg-slate-800 group-hover:bg-slate-50 dark:group-hover:bg-slate-700/30">
                          {student.name}
                        </td>
                        {daysInMonth.map(date => {
                          const status = getAttendanceStatus(student.id, date);
                          return (
                            <td 
                              key={date.toString()} 
                              className={`p-1 border-b border-slate-100 dark:border-slate-700/50 ${
                                isWeekend(date) ? 'bg-red-50/50 dark:bg-red-900/10' : ''
                              }`}
                            >
                              {!isWeekend(date) ? (
                                <select
                                  value={status}
                                  onChange={(e) => handleStatusChange(student.id, date, e.target.value as any)}
                                  className={`w-full h-8 text-center rounded appearance-none cursor-pointer text-xs font-bold
                                    ${status === '.' ? 'text-emerald-600 bg-transparent hover:bg-emerald-50 dark:hover:bg-emerald-900/20' : ''}
                                    ${status === 'S' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' : ''}
                                    ${status === 'I' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' : ''}
                                    ${status === 'A' ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' : ''}
                                  `}
                                >
                                  <option value=".">.</option>
                                  <option value="S">S</option>
                                  <option value="I">I</option>
                                  <option value="A">A</option>
                                </select>
                              ) : (
                                <span className="text-red-300 dark:text-red-800/50">-</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="p-3 border-b border-slate-100 dark:border-slate-700/50 font-bold text-blue-600 dark:text-blue-400 bg-blue-50/30 dark:bg-blue-900/10">{recap.s}</td>
                        <td className="p-3 border-b border-slate-100 dark:border-slate-700/50 font-bold text-amber-600 dark:text-amber-400 bg-amber-50/30 dark:bg-amber-900/10">{recap.i}</td>
                        <td className="p-3 border-b border-slate-100 dark:border-slate-700/50 font-bold text-red-600 dark:text-red-400 bg-red-50/30 dark:bg-red-900/10">{recap.a}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            <div className="p-6 flex gap-6 text-sm border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2"><span className="w-6 h-6 rounded flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-emerald-600 font-bold">.</span> Hadir</div>
              <div className="flex items-center gap-2"><span className="w-6 h-6 rounded flex items-center justify-center bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 font-bold">S</span> Sakit</div>
              <div className="flex items-center gap-2"><span className="w-6 h-6 rounded flex items-center justify-center bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 font-bold">I</span> Izin</div>
              <div className="flex items-center gap-2"><span className="w-6 h-6 rounded flex items-center justify-center bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 font-bold">A</span> Alpa</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
