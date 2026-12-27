
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserCircle } from 'lucide-react';

import { logout } from '../store/authSlice';

function PatientNavbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const user = useSelector((state) => state.auth.user);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login', { replace: true });
    };

    return (
        <header className="navbar">
            <div className="navbar-title">
                <h2>Espace Patient</h2>
                <p>Votre espace personnel MediCare</p>
            </div>

            <div className="navbar-user">
                <div className="navbar-user-info">
                    <UserCircle size={22} />
                    <div>
                        <strong>{user?.nom || 'Patient'}</strong>
                        <span>Patient</span>
                    </div>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                    title="Se déconnecter"
                >
                    <LogOut size={18} />
                    <span>Déconnexion</span>
                </button>
            </div>
        </header>
    );
}

export default PatientNavbar;
