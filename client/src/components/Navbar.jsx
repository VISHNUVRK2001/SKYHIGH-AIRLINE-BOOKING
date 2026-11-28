import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useContext } from 'react';
import { Menu, X, Plane, User, LogOut, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { user, logout } = useContext(AuthContext);
    const { addToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    const isAdminRoute = location.pathname.startsWith('/admin');
    const isAdmin = user?.role === 'admin';

    const handleLogout = () => {
        logout();
        addToast('Logged out successfully', 'info');
        navigate('/');
        setIsOpen(false);
    };

    return (
        <nav className="fixed w-full z-50 bg-black/50 backdrop-blur-md border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center space-x-2">
                        <Plane className="h-8 w-8 text-blue-500" />
                        <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            SkyHigh
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center space-x-8">
                        {!isAdminRoute && (
                            <>
                                <Link to="/" className="text-gray-300 hover:text-white transition text-sm font-medium">Home</Link>
                                <Link to="/flights" className="text-gray-300 hover:text-white transition text-sm font-medium">Flights</Link>
                                <Link to="/track" className="text-gray-300 hover:text-white transition text-sm font-medium">Track Your Booking</Link>
                                <Link to="/about" className="text-gray-300 hover:text-white transition text-sm font-medium">About</Link>
                            </>
                        )}

                        {user ? (
                            <div className="flex items-center space-x-6">
                                {isAdmin && (
                                    <Link to="/admin/dashboard" className="text-gray-300 hover:text-white transition text-sm font-medium flex items-center space-x-2">
                                        <Shield className="h-4 w-4" />
                                        <span>Dashboard</span>
                                    </Link>
                                )}

                                {!isAdminRoute && !isAdmin && (
                                    <Link to="/bookings" className="text-gray-300 hover:text-white transition text-sm font-medium">My Bookings</Link>
                                )}

                                <div className="flex items-center space-x-3 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                                    <User className="h-4 w-4 text-blue-400" />
                                    <span className="text-sm font-medium text-white">{user.name}</span>
                                </div>
                                <button onClick={handleLogout} className="text-gray-400 hover:text-red-400 transition">
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        ) : (
                            !isAdminRoute && (
                                <div className="flex items-center space-x-4">
                                    <Link to="/login" className="text-gray-300 hover:text-white transition text-sm font-medium">Login</Link>
                                    <Link to="/signup" className="bg-white text-black px-5 py-2 rounded-full font-medium hover:bg-gray-200 transition text-sm">
                                        Sign Up
                                    </Link>
                                </div>
                            )
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-2 rounded-md hover:bg-white/10"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-black/90 backdrop-blur-xl"
                    >
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                            <Link to="/" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-white/10">
                                Flights
                            </Link>
                            <Link to="/track" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-white/10">
                                Track Booking
                            </Link>
                            {user && (
                                <Link to="/bookings" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-white/10">
                                    My Bookings
                                </Link>
                            )}
                            {user ? (
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-white/10"
                                >
                                    Logout
                                </button>
                            ) : (
                                <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium hover:bg-white/10">
                                    Login
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav >
    );
};

export default Navbar;
