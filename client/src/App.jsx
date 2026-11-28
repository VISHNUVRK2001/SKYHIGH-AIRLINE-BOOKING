import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthProvider } from './context/AuthContext';
import AuthContext from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import TrackBooking from './pages/TrackBooking';
import AdminDashboard from './pages/AdminDashboard';
import FlightDetails from './pages/FlightDetails';
import Flights from './pages/Flights';
import About from './pages/About';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { ToastProvider } from './context/ToastContext';
import AirplaneLoader from './components/AirplaneLoader';
import BackToPortfolio from './components/BackToPortfolio';

const LandingPage = () => {
  const { user, loading } = useContext(AuthContext);
  if (loading) {
    return <AirplaneLoader message="Loading SkyHigh..." fullScreen={true} />;
  }
  return user ? <Home /> : <Login />;
};

function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen bg-[#0f0f12] text-white">
            <Navbar />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/bookings" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/track" element={<TrackBooking />} />
              <Route path="/track/:id" element={<TrackBooking />} />
              <Route path="/flights" element={<Flights />} />
              <Route path="/flights/:id" element={<FlightDetails />} />
              <Route path="/about" element={<About />} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminRoute />} />
              <Route path="/admin/dashboard" element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
            </Routes>
            <BackToPortfolio />
          </div>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
