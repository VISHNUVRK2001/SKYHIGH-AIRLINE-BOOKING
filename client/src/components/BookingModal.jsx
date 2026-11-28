import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, User, CreditCard, Briefcase, ShieldCheck, Armchair, Plane } from 'lucide-react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import AirplaneLoader from './AirplaneLoader';

const FARE_CLASSES = {
    economy_saver: { label: 'Economy Saver', multiplier: 1.0, features: ['Standard Seat', 'No Refunds'] },
    economy_flexi: { label: 'Economy Flexi', multiplier: 1.2, features: ['Standard Seat', 'Free Date Change', 'Refundable'] },
    business: { label: 'Business Class', multiplier: 2.5, features: ['Luxury Seat', 'Priority Boarding', 'Free Meal', 'Refundable'] }
};

const BookingModal = ({ flight, onClose, user, initialDate = '' }) => {
    const navigate = useNavigate();
    const [date, setDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
    const [passengers, setPassengers] = useState([{ name: '', age: '', passport: '' }]);
    const [fareClass, setFareClass] = useState('economy_saver');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [totalPrice, setTotalPrice] = useState(0);

    useEffect(() => {
        if (initialDate) {
            setDate(initialDate);
        }
    }, [initialDate]);

    useEffect(() => {
        if (flight) {
            const basePrice = flight.price;
            const multiplier = FARE_CLASSES[fareClass].multiplier;
            const count = passengers.length;
            setTotalPrice(Math.floor(basePrice * multiplier * count));
        }
    }, [flight, fareClass, passengers]);

    const handleAddPassenger = () => {
        setPassengers([...passengers, { name: '', age: '', passport: '' }]);
    };

    const handlePassengerChange = (index, field, value) => {
        const newPassengers = [...passengers];
        newPassengers[index][field] = value;
        setPassengers(newPassengers);
    };

    const handleRemovePassenger = (index) => {
        if (passengers.length > 1) {
            const newPassengers = passengers.filter((_, i) => i !== index);
            setPassengers(newPassengers);
        }
    };

    const handleBook = async () => {
        setLoading(true);
        setError('');
        try {
            // Basic validation
            if (passengers.some(p => !p.name || !p.age || !p.passport)) {
                throw new Error("Please fill in all passenger details including passport.");
            }

            const res = await api.post('/bookings', {
                flightId: flight.id,
                selectedDate: date,
                passengers,
                fareClass,
                totalPrice
            });

            // Simulate processing time for animation
            setTimeout(() => {
                navigate(`/track/${res.data.trackingId}`);
            }, 3000); // 3 seconds delay for animation

        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Booking failed');
            setLoading(false);
        }
    };

    if (!flight) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
            >
                <div onClick={onClose} className="absolute inset-0"></div>
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-[#1a1a1e] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl relative z-10 my-8"
                >
                    <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-blue-900/20 to-purple-900/20">
                        <div>
                            <h3 className="text-2xl font-bold text-white">Book Flight</h3>
                            <div className="flex flex-wrap items-center gap-2 text-gray-400 text-sm mt-1">
                                <span className="font-semibold text-white">{flight.airlineName}</span>
                                <span>•</span>
                                <span>{flight.flightNo}</span>
                                <span>•</span>
                                <span className="text-blue-400">{flight.from.split('(')[0]} → {flight.to.split('(')[0]}</span>
                                {date && (
                                    <>
                                        <span>•</span>
                                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-medium text-xs">
                                            <Calendar className="h-3 w-3 inline mr-1" />
                                            <span>{date}</span>
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
                            <X className="h-6 w-6 text-gray-400" />
                        </button>
                    </div>

                    <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl mb-6 text-sm flex items-start space-x-2">
                                <span className="mt-0.5">⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="space-y-8">
                            {/* Class Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">Cabin Class</label>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {Object.entries(FARE_CLASSES).map(([key, details]) => (
                                        <div
                                            key={key}
                                            onClick={() => setFareClass(key)}
                                            className={`border rounded-xl p-4 cursor-pointer transition relative overflow-hidden ${fareClass === key
                                                ? 'border-blue-500 bg-blue-500/10'
                                                : 'border-white/10 bg-white/5 hover:border-white/30'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <span className={`font-bold ${fareClass === key ? 'text-blue-400' : 'text-white'}`}>{details.label}</span>
                                                {key === 'business' && <Briefcase className="h-4 w-4 text-yellow-500" />}
                                                {key === 'economy_flexi' && <ShieldCheck className="h-4 w-4 text-green-500" />}
                                                {key === 'economy_saver' && <Armchair className="h-4 w-4 text-gray-500" />}
                                            </div>
                                            <ul className="space-y-1">
                                                {details.features.map(f => (
                                                    <li key={f} className="text-xs text-gray-400 flex items-center space-x-1">
                                                        <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                                                        <span>{f}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <div className="mt-3 text-lg font-bold text-white">
                                                ${Math.floor(flight.price * details.multiplier)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Passengers */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <label className="block text-sm font-medium text-gray-400 uppercase tracking-wide">Passenger Details</label>
                                    <button
                                        onClick={handleAddPassenger}
                                        className="text-xs bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full hover:bg-blue-600/30 transition border border-blue-600/30"
                                    >
                                        + Add Passenger
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    {passengers.map((p, i) => (
                                        <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-4 relative group">
                                            {passengers.length > 1 && (
                                                <button
                                                    onClick={() => handleRemovePassenger(i)}
                                                    className="absolute top-2 right-2 p-1 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                                                    title="Remove"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            )}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <div className="relative">
                                                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                                                    <input
                                                        type="text"
                                                        placeholder="Full Name (as per Passport)"
                                                        value={p.name}
                                                        onChange={(e) => handlePassengerChange(i, 'name', e.target.value)}
                                                        className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                                                    />
                                                </div>
                                                <div className="relative">
                                                    <Briefcase className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                                                    <input
                                                        type="text"
                                                        placeholder="Passport Number"
                                                        value={p.passport}
                                                        onChange={(e) => handlePassengerChange(i, 'passport', e.target.value)}
                                                        className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-blue-500 transition uppercase"
                                                    />
                                                </div>
                                                <input
                                                    type="number"
                                                    placeholder="Age"
                                                    value={p.age}
                                                    onChange={(e) => handlePassengerChange(i, 'age', e.target.value)}
                                                    className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 px-3 text-sm text-white focus:outline-none focus:border-blue-500 transition"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 border-t border-white/10 bg-black/30 backdrop-blur-md">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <div className="text-sm text-gray-400">Total Amount</div>
                                <div className="text-sm text-gray-500">
                                    {passengers.length} Passenger(s) • {FARE_CLASSES[fareClass].label}
                                    {date && <span className="text-blue-400 ml-1.5">• 📅 {date}</span>}
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-white">${totalPrice.toLocaleString()}</div>
                        </div>
                        <button
                            onClick={handleBook}
                            disabled={loading || !date}
                            className={`w-full py-4 rounded-xl font-bold transition flex items-center justify-center space-x-2 text-lg ${loading || !date
                                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-600/20 transform active:scale-[0.99]'
                                }`}
                        >
                            <CreditCard className="h-5 w-5" />
                            <span>Confirm & Pay</span>
                        </button>
                    </div>

                    {/* Loading Overlay with Animation */}
                    <AnimatePresence>
                        {loading && (
                            <div className="absolute inset-0 z-50 bg-[#1a1a1e] flex items-center justify-center rounded-2xl">
                                <AirplaneLoader message="Processing Payment" fullScreen={false} />
                            </div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default BookingModal;
