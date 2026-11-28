import { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, AlertCircle, KeyRound, X, Check } from 'lucide-react';
import AirplaneLoader from '../components/AirplaneLoader';

const DEMO_ACCOUNTS = [
    {
        id: 'user',
        roleLabel: 'PASSENGER (USER)',
        email: 'demo@skyhigh.com',
        password: 'password123',
        badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
        cardClass: 'bg-blue-950/30 border-blue-500/20 hover:border-blue-500/40',
        btnClass: 'bg-blue-600 hover:bg-blue-500 text-white'
    },
    {
        id: 'admin',
        roleLabel: 'AIRLINE ADMIN',
        email: 'skyhighadmin@gmail.com',
        password: 'skyhighadmin',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        cardClass: 'bg-amber-950/20 border-amber-500/20 hover:border-amber-500/40',
        btnClass: 'bg-amber-600 hover:bg-amber-500 text-white'
    }
];

const Login = () => {
    const { login, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showDemoPopup, setShowDemoPopup] = useState(true);
    const [filledRole, setFilledRole] = useState(null);

    const handleAutoFill = (account) => {
        setFormData({ email: account.email, password: account.password });
        setError('');
        setFilledRole(account.id);
        setTimeout(() => setFilledRole(null), 1500);
    };

    useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(formData.email, formData.password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f0f12] relative overflow-hidden px-4 py-20 pb-72 sm:py-12">
            {loading && <AirplaneLoader message="Logging you in..." />}

            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1556382363-8967ac2b3543?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-20"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-black/60 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl w-full max-w-md z-10"
            >
                <h2 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    Welcome Back
                </h2>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-4 flex items-center space-x-2">
                        <AlertCircle className="h-5 w-5" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="relative group">
                        <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-400 transition" />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition placeholder-gray-500"
                            required
                        />
                    </div>
                    <div className="relative group">
                        <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-400 transition" />
                        <input
                            type="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition placeholder-gray-500"
                            required
                        />
                    </div>

                    <div className="flex justify-end">
                        <Link to="/forgot-password" className="text-sm text-blue-400 hover:text-blue-300 transition">
                            Forgot Password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg shadow-blue-600/20 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span>Sign In</span>
                        <ArrowRight className="h-5 w-5" />
                    </button>
                </form>

                <p className="mt-6 text-center text-gray-400">
                    Don't have an account?{' '}
                    <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-medium transition">
                        Sign Up
                    </Link>
                </p>
            </motion.div>

            {/* Fixed Responsive Guest Demo Logins Popup */}
            <AnimatePresence>
                {showDemoPopup ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="fixed bottom-16 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 sm:w-80 z-40 bg-[#161822]/95 backdrop-blur-xl border border-white/15 rounded-2xl p-4 shadow-2xl shadow-black/60"
                    >
                        <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center space-x-2">
                                <KeyRound className="h-4 w-4 text-amber-400" />
                                <h3 className="text-sm font-bold text-white">Guest Demo Logins</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowDemoPopup(false)}
                                aria-label="Close demo logins"
                                className="p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 mb-3">Click a role to auto-fill credentials:</p>

                        <div className="space-y-2.5">
                            {DEMO_ACCOUNTS.map((account) => (
                                <div
                                    key={account.id}
                                    className={`border rounded-xl p-2.5 transition flex items-center justify-between gap-2 ${account.cardClass}`}
                                >
                                    <div className="min-w-0 flex-1">
                                        <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border mb-1.5 tracking-wide ${account.badgeClass}`}>
                                            {account.roleLabel}
                                        </span>
                                        <div className="text-[11px] text-gray-300 truncate">
                                            <span className="text-gray-500">Email: </span>
                                            <span className="font-mono bg-white/5 px-1 py-0.5 rounded text-white">{account.email}</span>
                                        </div>
                                        <div className="text-[11px] text-gray-300 mt-1 truncate">
                                            <span className="text-gray-500">Pass: </span>
                                            <span className="font-mono bg-white/5 px-1 py-0.5 rounded text-white">{account.password}</span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleAutoFill(account)}
                                        className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1 shadow-md ${account.btnClass}`}
                                    >
                                        {filledRole === account.id ? (
                                            <>
                                                <Check className="h-3.5 w-3.5" />
                                                <span>Filled</span>
                                            </>
                                        ) : (
                                            <span>Auto Fill</span>
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                ) : (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        type="button"
                        onClick={() => setShowDemoPopup(true)}
                        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center space-x-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-[#161822]/90 hover:bg-[#1f2333] text-white text-xs sm:text-sm font-semibold border border-amber-500/30 hover:border-amber-400/60 shadow-xl shadow-black/50 backdrop-blur-md transition"
                    >
                        <KeyRound className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400" />
                        <span>Demo Logins</span>
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Login;
