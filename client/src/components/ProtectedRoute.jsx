import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-[#0f0f12] text-white">Loading...</div>;
    }

    if (!user) {
        // If it's an admin route check, let them stay if they are going to admin login
        // But here we are wrapping the dashboard, so if no user, redirect to appropriate login
        return <Navigate to={adminOnly ? "/admin" : "/login"} />;
    }

    if (adminOnly && user.role !== 'admin') {
        return <Navigate to="/" />;
    }

    return children;
};

export default ProtectedRoute;
