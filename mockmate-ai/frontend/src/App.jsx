import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './pages/ResumeUpload';
import CreateInterview from './pages/CreateInterview';
import InterviewScreen from './pages/InterviewScreen';
import VerbalInterviewScreen from './pages/VerbalInterviewScreen';
import Feedback from './pages/Feedback';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/resume" element={<ProtectedRoute><ResumeUpload /></ProtectedRoute>} />
            <Route path="/interview/create" element={<ProtectedRoute><CreateInterview /></ProtectedRoute>} />
            <Route path="/interview/:id/verbal" element={<ProtectedRoute><VerbalInterviewScreen /></ProtectedRoute>} />
            <Route path="/interview/:id" element={<ProtectedRoute><InterviewScreen /></ProtectedRoute>} />
            <Route path="/feedback/:id" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
