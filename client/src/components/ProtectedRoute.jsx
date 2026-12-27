
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

function ProtectedRoute({ role }) {
    const { user, isAuthenticated } = useSelector(
        (state) => state.auth
    );

    // Vérifier si l'utilisateur est connecté
    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    // Vérifier le rôle de l'utilisateur
    if (role && user.role !== role) {
        return <Navigate
            to={
                user.role === 'admin'
                    ? '/admin/dashboard'
                    : '/patient/dashboard'
            }
            replace
        />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
