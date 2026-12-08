import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const BookAppointmentPage = lazy(() => import('./pages/BookAppointmentPage'));
const MyAppointmentsPage = lazy(() => import('./pages/MyAppointmentsPage'));
const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Suspense fallback={<main className="page-shell"><div className="panel loading-panel">Loading MediSlot…</div></main>}>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/book" element={<ProtectedRoute roles={['patient']}><BookAppointmentPage /></ProtectedRoute>} />
            <Route path="/my-appointments" element={<ProtectedRoute roles={['patient']}><MyAppointmentsPage /></ProtectedRoute>} />
            <Route path="/doctor" element={<ProtectedRoute roles={['doctor']}><DoctorPanel /></ProtectedRoute>} />
            <Route path="*" element={<ProtectedRoute roles={['patient','doctor']}><p className="not-found">Page not found</p></ProtectedRoute>} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
