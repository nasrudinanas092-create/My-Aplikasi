import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Attendance from './pages/Attendance';
import Grades from './pages/Grades';
import TeacherBio from './pages/TeacherBio';
import AIDocuments from './pages/AIDocuments';
import Calendar from './pages/Calendar';
import Settings from './pages/Settings';
import MediaAI from './pages/MediaAI';
import AIAssessment from './pages/AIAssessment';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="grades" element={<Grades />} />
          <Route path="teacher" element={<TeacherBio />} />
          <Route path="documents" element={<AIDocuments />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="settings" element={<Settings />} />
          <Route path="media" element={<MediaAI />} />
          <Route path="assessment" element={<AIAssessment />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
