import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import BookingModal from '../components/BookingModal';
import AuthContext from '../context/AuthContext';
import { Plane, Clock, Calendar, MapPin, DollarSign, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const FlightDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const dateParam = queryParams.get('date') || '';
    const { user } = useContext(AuthContext);
    const [flight, setFlight] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showBookingModal, setShowBookingModal] = useState(false);

    useEffect(() => {
        const fetchFlight = async () => {
            try {
                // Try to fetch specific flight
                const res = await api.get(`/flights/${id}`);
                setFlight(res.data);
            } catch (err) {
                console.error("Error fetching flight details:", err);
                // Fallback: If not found (mock api limitation), find in all flights list
                try {
                    const allRes = await api.get('/flights');
                    const found = allRes.data.find(f => f.id === id);
                    if (found) setFlight(found);
                } catch (e) {
                    console.error("Fallback failed", e);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchFlight();
    }, [id]);

    const handleBookClick = () => {
        if (!user) {
            navigate('/login');
        } else {
            setShowBookingModal(true);
        }
    };

    if (loading) return (
        <div className="min-h-screen pt-24 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
        </div>
    );

    if (!flight) return (
        <div className="min-h-screen pt-24 text-center text-gray-400">
            <h2 className="text-2xl font-bold mb-4">Flight Not Found</h2>
            <button onClick={() => navigate('/')} className="text-blue-400 hover:text-blue-300">Go Back Home</button>
        </div>
    );

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 pb-20 max-w-7xl mx-auto">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-400 hover:text-white mb-8 transition"
            >
                <ArrowLeft className="h-5 w-5" />
                <span>Back</span>
            </button>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-12"
            >
                <div className="space-y-8">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-2">{flight.airlineName}</h1>
                        <div className="flex items-center space-x-4 text-gray-400">
                            <span className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-sm font-medium border border-blue-500/20">
                                {flight.flightNo}
                            </span>
                            <span>Non-stop</span>
                        </div>
                    </div>

                    <div className="bg-[#1a1a1e] border border-white/5 rounded-3xl p-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Plane className="h-64 w-64 text-white transform rotate-45" />
                        </div>

                        <div className="relative z-10 space-y-12">
                            <div className="flex justify-between items-center">
                                <div>
                                    <div className="text-4xl font-bold text-white mb-1">{flight.departureTime}</div>
                                    <div className="text-lg text-gray-400">{flight.from}</div>
                                </div>
                                <div className="flex-1 px-8 text-center">
                                    <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-gray-500 to-transparent relative">
                                        <Plane className="h-6 w-6 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform rotate-90" />
                                    </div>
                                    <div className="text-sm text-gray-500 mt-4">Duration: ~8h</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-4xl font-bold text-white mb-1">{flight.arrivalTime}</div>
                                    <div className="text-lg text-gray-400">{flight.to}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-black/20 rounded-2xl p-4 border border-white/5">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <Calendar className="h-5 w-5 text-gray-400" />
                                        <span className="text-gray-400">Date</span>
                                    </div>
                                    <div className="text-xl font-medium text-white">{dateParam || 'Daily Flights'}</div>
                                </div>
                                <div className="bg-black/20 rounded-2xl p-4 border border-white/5">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <DollarSign className="h-5 w-5 text-green-400" />
                                        <span className="text-gray-400">Price</span>
                                    </div>
                                    <div className="text-xl font-bold text-green-400">${flight.price}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-[#1a1a1e] border border-white/5 rounded-3xl p-8 h-fit">
                    <h2 className="text-2xl font-bold text-white mb-6">Booking Details</h2>
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-start space-x-3 text-gray-400">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                            <span>Free standard seat selection</span>
                        </li>
                        <li className="flex items-start space-x-3 text-gray-400">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                            <span>Cabin baggage 7kg included</span>
                        </li>
                        <li className="flex items-start space-x-3 text-gray-400">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                            <span>Instant confirmation email</span>
                        </li>
                        <li className="flex items-start space-x-3 text-gray-400">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                            <span>24/7 Customer Support</span>
                        </li>
                    </ul>

                    <button
                        onClick={handleBookClick}
                        className="w-full py-4 rounded-xl bg-white text-black font-bold text-lg hover:bg-gray-200 transition shadow-lg shadow-white/5"
                    >
                        Book Now - ${flight.price}
                    </button>
                    <p className="text-center text-xs text-gray-500 mt-4">Safe & Secure Payment</p>
                </div>
            </motion.div>

            {showBookingModal && (
                <BookingModal
                    flight={flight}
                    user={user}
                    initialDate={dateParam}
                    onClose={() => setShowBookingModal(false)}
                />
            )}
        </div>
    );
};

// Helper Icon
const CheckCircle = ({ className }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

export default FlightDetails;
