import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import localforage from 'localforage';
import { Student, StudentAttendance, StudentGrades, TeacherBio, AppSettings } from './types';

// Custom storage using localforage for larger data limits
const storage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await localforage.getItem(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await localforage.setItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await localforage.removeItem(name);
  },
};

interface AppState {
  isLoggedIn: boolean;
  login: () => void;
  logout: () => void;

  students: Student[];
  addStudent: (student: Student) => void;
  updateStudent: (id: string, student: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  attendance: StudentAttendance[];
  updateAttendance: (studentId: string, date: string, status: 'S' | 'I' | 'A' | '.') => void;

  grades: StudentGrades[];
  updateGrade: (studentId: string, subject: string, field: keyof import('./types').SubjectGrades, value: number) => void;

  teacherBio: TeacherBio;
  updateTeacherBio: (bio: Partial<TeacherBio>) => void;

  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      login: () => set({ isLoggedIn: true }),
      logout: () => set({ isLoggedIn: false }),

      students: [],
      addStudent: (student) => set((state) => ({
        students: [...state.students, student].sort((a, b) => a.name.localeCompare(b.name))
      })),
      updateStudent: (id, updatedStudent) => set((state) => ({
        students: state.students.map(s => s.id === id ? { ...s, ...updatedStudent } : s).sort((a, b) => a.name.localeCompare(b.name))
      })),
      deleteStudent: (id) => set((state) => ({
        students: state.students.filter(s => s.id !== id)
      })),

      attendance: [],
      updateAttendance: (studentId, date, status) => set((state) => {
        const existing = state.attendance.find(a => a.studentId === studentId);
        if (existing) {
          return {
            attendance: state.attendance.map(a => 
              a.studentId === studentId 
                ? { ...a, records: { ...a.records, [date]: status } } 
                : a
            )
          };
        } else {
          return {
            attendance: [...state.attendance, { studentId, records: { [date]: status } }]
          };
        }
      }),

      grades: [],
      updateGrade: (studentId, subject, field, value) => set((state) => {
        const existing = state.grades.find(g => g.studentId === studentId);
        
        let newSubjects = existing ? { ...existing.subjects } : {};
        let currentSubject = newSubjects[subject] || { daily1: 0, daily2: 0, daily3: 0, mid: 0, pas: 0, raport: 0 };
        
        currentSubject = { ...currentSubject, [field]: value };
        // Calculate raport: (avg(daily) + mid + pas) / 3
        const avgDaily = (currentSubject.daily1 + currentSubject.daily2 + currentSubject.daily3) / 3;
        currentSubject.raport = Math.round((avgDaily + currentSubject.mid + currentSubject.pas) / 3);
        
        newSubjects[subject] = currentSubject;

        if (existing) {
          return {
            grades: state.grades.map(g => 
              g.studentId === studentId 
                ? { ...g, subjects: newSubjects } 
                : g
            )
          };
        } else {
          return {
            grades: [...state.grades, { studentId, subjects: newSubjects }]
          };
        }
      }),

      teacherBio: {
        schoolLogo: '',
        schoolName: '',
        teacherName: '',
        birthPlaceDate: '',
        nip: '',
        contact: '',
        address: '',
        email: '',
        motto: '',
        titiMangsa: '',
        academicYear: '2023/2024',
        className: ''
      },
      updateTeacherBio: (bio) => set((state) => ({
        teacherBio: { ...state.teacherBio, ...bio }
      })),

      settings: {
        theme: 'light',
        autoBrightness: false,
        baseColor: '#86efac' // default light green
      },
      updateSettings: (settings) => set((state) => ({
        settings: { ...state.settings, ...settings }
      })),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => storage),
    }
  )
);
