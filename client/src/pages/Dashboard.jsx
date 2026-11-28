import { useState, useEffect, useContext } from 'react';
import api, { API_BASE_URL } from '../api/axios';
import { motion } from 'framer-motion';
import { Plane, Calendar, Clock, CheckCircle, XCircle, FileText } from 'lucide-react';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await api.get('/bookings/user');
                setBookings(res.data);
            } catch (err) {
                console.error("Error fetching bookings:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    const downloadTicket = (bookingId) => {
        const url = `${API_BASE_URL}/bookings/ticket/${bookingId}/pdf`;
        window.open(url, '_blank');
    };

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-white">My Bookings</h1>
            </div>

            {loading ? (
                <div className="text-center text-gray-500">Loading bookings...</div>
            ) : bookings.length === 0 ? (
                <div className="text-center text-gray-500 py-12">
                    <Plane className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No bookings found.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {bookings.map((booking, index) => (
                        <motion.div
                            key={booking.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-[#1a1a1e] border border-white/5 rounded-2xl p-6 hover:border-blue-500/20 transition shadow-lg"
                        >
                            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-center md:text-left">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-3 justify-center md:justify-start mb-2">
                                        <span className="text-blue-400 font-bold text-lg">{booking.flightDetails.airlineName}</span>
                                        <span className="text-gray-500 text-sm">|</span>
                                        <span className="text-gray-400 text-sm">{booking.flightDetails.flightNo}</span>
                                    </div>
                                    <div className="flex items-center space-x-4 md:space-x-8 justify-center md:justify-start">
                                        <div>
                                            <div className="text-2xl font-bold text-white">{booking.flightDetails.departureTime}</div>
                                            <div className="text-xs text-gray-500">{booking.flightDetails.from}</div>
                                        </div>
                                        <div className="text-gray-600">→</div>
                                        <div>
                                            <div className="text-2xl font-bold text-white">{booking.flightDetails.arrivalTime}</div>
                                            <div className="text-xs text-gray-500">{booking.flightDetails.to}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col items-center md:items-end space-y-2">
                                    <div className="flex items-center space-x-2 text-sm text-gray-400">
                                        <Calendar className="h-4 w-4" />
                                        <span>{booking.selectedDate}</span>
                                    </div>
                                    <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${booking.status === 'confirmed' ? 'bg-green-500/10 text-green-400' :
                                            booking.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
                                                'bg-red-500/10 text-red-400'
                                        }`}>
                                        <span className="uppercase">{booking.status}</span>
                                    </div>
                                    <div className="text-xs text-gray-500">Ref: {booking.trackingId}</div>
                                </div>

                                <div className="md:ml-8 pt-4 md:pt-0 border-t md:border-t-0 border-white/5 w-full md:w-auto flex justify-center">
                                    {booking.status === 'confirmed' && (
                                        <button
                                            onClick={() => downloadTicket(booking.id)}
                                            className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-2"
                                        >
                                            <FileText className="h-4 w-4" />
                                            <span>Ticket</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
