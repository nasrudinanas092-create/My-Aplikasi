import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWeekend, addMonths, subMonths } from 'date-fns';
import { id } from 'date-fns/locale';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { motion } from 'framer-motion';

// Mock Hijri Converter (Simplified for demo purposes)
const getHijriDate = (date: Date) => {
  const day = date.getDate();
  const month = date.getMonth();
  const hijriMonths = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Syaban', 'Ramadhan', 'Syawal', 'Dzulqaidah', 'Dzulhijjah'];
  // Very rough approximation
  const hDay = (day + 10) % 30 || 30;
  const hMonth = (month + 8) % 12;
  const hYear = 1445 + Math.floor((month + 8) / 12);
  return { day: hDay, month: hijriMonths[hMonth], year: hYear };
};

// Mock Javanese Pasaran
const getPasaran = (date: Date) => {
  const pasaran = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
  const epoch = new Date(1970, 0, 1).getTime();
  const diff = Math.floor((date.getTime() - epoch) / (1000 * 60 * 60 * 24));
  return pasaran[(diff % 5 + 5) % 5];
};

const holidays = [
  { date: '2024-01-01', name: 'Tahun Baru Masehi' },
  { date: '2024-02-08', name: 'Isra Mikraj Nabi Muhammad SAW' },
  { date: '2024-02-10', name: 'Tahun Baru Imlek' },
  { date: '2024-03-11', name: 'Hari Suci Nyepi' },
  { date: '2024-03-29', name: 'Wafat Isa Al Masih' },
  { date: '2024-03-31', name: 'Hari Paskah' },
  { date: '2024-04-10', name: 'Hari Raya Idul Fitri' },
  { date: '2024-04-11', name: 'Hari Raya Idul Fitri' },
  { date: '2024-05-01', name: 'Hari Buruh Internasional' },
  { date: '2024-05-09', name: 'Kenaikan Isa Al Masih' },
  { date: '2024-05-23', name: 'Hari Raya Waisak' },
  { date: '2024-06-01', name: 'Hari Lahir Pancasila' },
  { date: '2024-06-17', name: 'Hari Raya Idul Adha' },
  { date: '2024-07-07', name: 'Tahun Baru Islam 1446 H' },
  { date: '2024-08-17', name: 'Hari Kemerdekaan RI' },
  { date: '2024-09-16', name: 'Maulid Nabi Muhammad SAW' },
  { date: '2024-12-25', name: 'Hari Raya Natal' },
];

export default function AcademicCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const startDay = monthStart.getDay();
  const blanks = Array(startDay).fill(null);

  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const getHoliday = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return holidays.find(h => h.date === dateStr);
  };

  const currentHijri = getHijriDate(currentDate);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <CalendarIcon className="w-6 h-6 text-emerald-500" />
          Kalender Akademik
        </h2>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700"
      >
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <button onClick={prevMonth} className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="text-center">
            <h3 className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              {format(currentDate, 'MMMM yyyy', { locale: id })}
            </h3>
            <p className="text-lg font-medium text-amber-600 dark:text-amber-500 mt-1">
              {currentHijri.month} {currentHijri.year} H
            </p>
          </div>

          <button onClick={nextMonth} className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors">
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 md:gap-4 mb-4">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day, i) => (
            <div key={day} className={`text-center font-bold py-2 ${i === 0 ? 'text-red-500' : 'text-slate-600 dark:text-slate-300'}`}>
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2 md:gap-4">
          {blanks.map((_, i) => (
            <div key={`blank-${i}`} className="p-2 md:p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 border border-transparent"></div>
          ))}
          
          {daysInMonth.map(date => {
            const isToday = isSameDay(date, new Date());
            const holiday = getHoliday(date);
            const isSun = date.getDay() === 0;
            const hijri = getHijriDate(date);
            const pasaran = getPasaran(date);

            return (
              <div 
                key={date.toString()} 
                className={`relative p-2 md:p-4 rounded-2xl border transition-all hover:shadow-md cursor-pointer min-h-[100px] flex flex-col
                  ${isToday ? 'bg-emerald-50 border-emerald-500 dark:bg-emerald-900/30 dark:border-emerald-500' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}
                  ${holiday ? 'bg-red-50/50 border-red-200 dark:bg-red-900/20 dark:border-red-800/50' : ''}
                `}
              >
                <div className="flex justify-between items-start">
                  <span className={`text-xl md:text-2xl font-bold ${isSun || holiday ? 'text-red-500' : 'text-slate-800 dark:text-slate-100'}`}>
                    {format(date, 'd')}
                  </span>
                  <span className="text-xs md:text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    {hijri.day}
                  </span>
                </div>
                
                <div className="mt-1 text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {pasaran}
                </div>

                {holiday && (
                  <div className="mt-auto pt-2 text-[10px] md:text-xs font-bold text-red-600 dark:text-red-400 leading-tight">
                    {holiday.name}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-blue-500" />
            Keterangan Bulan Ini
          </h4>
          <ul className="space-y-2">
            {daysInMonth.map(date => {
              const holiday = getHoliday(date);
              if (holiday) {
                return (
                  <li key={date.toString()} className="flex items-start gap-3 text-sm">
                    <span className="font-bold text-red-500 min-w-[100px]">{format(date, 'dd MMM yyyy', { locale: id })}</span>
                    <span className="text-slate-700 dark:text-slate-300">{holiday.name}</span>
                  </li>
                );
              }
              return null;
            })}
            {/* Mock Kemenag Info */}
            {currentHijri.month === 'Ramadhan' && (
              <li className="flex items-start gap-3 text-sm mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 min-w-[100px]">Info Falakiyah</span>
                <span className="text-slate-700 dark:text-slate-300">Rukyatul Hilal penentuan awal Ramadhan dilaksanakan pada akhir bulan Syaban.</span>
              </li>
            )}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
