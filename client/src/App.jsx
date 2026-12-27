
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import Dashboard from './pages/admin/Dashboard';
import Patients from './pages/admin/Patients';
import Medecins from './pages/admin/Medecins';
import RendezVous from './pages/admin/RendezVous';
import Consultations from './pages/admin/Consultations';

import PatientDashboard from './pages/patient/Dashboard';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import PatientSidebar from './components/PatientSidebar';
import PatientNavbar from './components/PatientNavbar';
import ProtectedRoute from './components/ProtectedRoute';
import RendezVousPatient from './pages/patient/RendezVous';
import PrendreRendezVous from './pages/patient/PrendreRendezVous';
import ConsultationsPatient from './pages/patient/Consultations';
import MedecinsPatient from './pages/patient/Medecins';
import ProfilPatient from './pages/patient/Profil';
function AdminLayout() {
    return (
        <div className="admin-layout">
            <Sidebar />

            <div className="admin-main">
                <Navbar />

                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function PatientLayout() {
    return (
        <div className="admin-layout">
            <PatientSidebar />

            <div className="admin-main">
                <PatientNavbar />

                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function App() {
    const { user, isAuthenticated } = useSelector(
        (state) => state.auth
    );

    const pageApresConnexion = user?.role === 'admin'
        ? '/admin/dashboard'
        : '/patient/dashboard';

    return (
        <Routes>
            {/* Connexion */}
            <Route
                path="/login"
                element={
                    isAuthenticated && user
                        ? <Navigate to={pageApresConnexion} replace />
                        : <Login />
                }
            />

            {/* Inscription */}
            <Route
                path="/register"
                element={
                    isAuthenticated && user
                        ? <Navigate to={pageApresConnexion} replace />
                        : <Register />
                }
            />

            {/* Espace Administrateur */}
            <Route element={<ProtectedRoute role="admin" />}>
                <Route element={<AdminLayout />}>
                    <Route
                        path="/admin/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/admin/patients"
                        element={<Patients />}
                    />

                    <Route
                        path="/admin/medecins"
                        element={<Medecins />}
                    />

                    <Route
                        path="/admin/rendez-vous"
                        element={<RendezVous />}
                    />

                    <Route
                        path="/admin/consultations"
                        element={<Consultations />}
                    />
                </Route>
            </Route>

            {/* Espace Patient */}
            <Route element={<ProtectedRoute role="user" />}>
                <Route element={<PatientLayout />}>
                    <Route
                        path="/patient/dashboard"
                        element={<PatientDashboard />}
                    />
                    <Route 
                        path="/patient/medecins"
                        element={<MedecinsPatient />} />
                    <Route
                       path="/patient/rendez-vous"
                       element={<RendezVousPatient />}
                      />
                    <Route
                     path="/patient/consultations"
                     element={<ConsultationsPatient />}
                      />

                    <Route
                      path="/patient/prendre-rendez-vous"
                      element={<PrendreRendezVous />}
                      />
                    <Route
                     path="/patient/profil"
                    element={<ProfilPatient />}
                      />
                </Route>
                
            </Route>

            {/* Redirections */}
            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />
        </Routes>
    );
}

export default App;
