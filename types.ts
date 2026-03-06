export interface Student {
  id: string;
  name: string;
  gender: 'L' | 'P';
  className?: string;
  nik?: string;
  noKk?: string;
  fatherName?: string;
  fatherNik?: string;
  motherName?: string;
  motherNik?: string;
  fatherJob?: string;
  motherJob?: string;
  hobby?: string;
  ambition?: string;
  address?: string;
  height?: number;
  weight?: number;
  headCircumference?: number;
  parentsIncome?: string;
}

export interface AttendanceRecord {
  date: string; // YYYY-MM-DD
  status: 'S' | 'I' | 'A' | '.';
}

export interface StudentAttendance {
  studentId: string;
  records: Record<string, 'S' | 'I' | 'A' | '.'>; // key is YYYY-MM-DD
}

export interface SubjectGrades {
  daily1: number;
  daily2: number;
  daily3: number;
  mid: number;
  pas: number;
  raport: number; // Calculated
}

export interface StudentGrades {
  studentId: string;
  subjects: Record<string, SubjectGrades>;
}

export interface TeacherBio {
  schoolLogo: string; // base64 or URL
  schoolName: string;
  teacherName: string;
  birthPlaceDate: string;
  nip: string;
  contact: string;
  address: string;
  email: string;
  motto: string;
  titiMangsa: string;
  academicYear: string;
  className: string;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  autoBrightness: boolean;
  baseColor: string;
}

export const SUBJECTS = {
  UMUM: [
    'Pendidikan Agama dan Budi Pekerti',
    'Pendidikan Kewarganegaraan',
    'Bahasa Indonesia',
    'Matematika',
    'Ilmu Pengetahuan Alam dan Sosial',
    'Pendidikan Jasmani Olahraga dan Kesehatan',
    'Pendidikan Bahasa Inggris',
    'Bahasa Sunda',
    'Seni Budaya'
  ],
  AGAMA: [
    'Al-Quran Hadits',
    'Aqidah Akhlak',
    'SKI',
    'Bahasa Arab'
  ],
  IPA_SMA: [
    'Kimia',
    'Biologi',
    'Fisika',
    'Matematika Peminatan'
  ],
  IPS_SMA: [
    'Ekonomi',
    'Sosiologi',
    'Geografi',
    'Sejarah Peminatan'
  ]
};

export const ALL_SUBJECTS = [
  ...SUBJECTS.UMUM,
  ...SUBJECTS.AGAMA,
  ...SUBJECTS.IPA_SMA,
  ...SUBJECTS.IPS_SMA
];
