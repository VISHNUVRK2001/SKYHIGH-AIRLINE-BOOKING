import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import AdminLogin from '../pages/AdminLogin';

const AdminRoute = () => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return null; // Or a loader

    if (user && user.role === 'admin') {
        return <Navigate to="/admin/dashboard" />;
    }

    return <AdminLogin />;
};

export default AdminRoute;
