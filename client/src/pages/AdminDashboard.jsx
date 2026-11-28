import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import AirplaneLoader from '../components/AirplaneLoader';
import { Plane, CheckCircle, XCircle, Plus, Trash2, TrendingUp, Users, DollarSign } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useToast } from '../context/ToastContext';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const { addToast } = useToast();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [bookings, setBookings] = useState([]);
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showAddFlight, setShowAddFlight] = useState(false);
    const [newFlight, setNewFlight] = useState({
        airlineName: '',
        flightNo: '',
        from: '',
        to: '',
        departureTime: '',
        arrivalTime: '',
        price: ''
    });

    // Chart Data populated from bookings
    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        if (user && user.role !== 'admin') {
            addToast('Access Denied', 'error');
            navigate('/');
        } else {
            fetchData();
        }
    }, [user, navigate]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [bookingRes, flightRes] = await Promise.all([
                api.get('/bookings/all'),
                api.get('/flights')
            ]);
            setBookings(bookingRes.data);
            setFlights(flightRes.data);
            processChartData(bookingRes.data);
        } catch (err) {
            console.error("Error fetching data:", err);
            addToast('Failed to fetch dashboard data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const processChartData = (bookings) => {
        // Simple aggregation by day of week
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const salesByDay = new Array(7).fill(0);

        bookings.forEach(b => {
            // Use createdAt if available, else random for mock feel or current day
            // For real app use b.createdAt
            const date = b.createdAt ? new Date(b.createdAt) : new Date();
            const dayIndex = date.getDay();
            if (b.status === 'confirmed') {
                salesByDay[dayIndex] += (b.totalPrice || 0);
            }
        });

        const data = days.map((day, index) => ({
            name: day,
            sales: salesByDay[index]
        }));
        setChartData(data);
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await api.patch(`/bookings/${id}`, { status });
            addToast(`Booking ${status} successfully`, 'success');
            fetchData(); // Refresh to show update
        } catch (err) {
            console.error("Error updating status:", err);
            addToast('Failed to update booking status', 'error');
        }
    };

    const handleDeleteFlight = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await api.delete(`/flights/${id}`);
            setFlights(flights.filter(f => f.id !== id));
            addToast('Flight deleted successfully', 'success');
        } catch (err) {
            console.error("Error deleting flight:", err);
            addToast('Failed to delete flight', 'error');
        }
    };

    const handleAddFlight = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/flights', newFlight);
            setFlights([...flights, res.data]);
            setShowAddFlight(false);
            setNewFlight({
                airlineName: '',
                flightNo: '',
                from: '',
                to: '',
                departureTime: '',
                arrivalTime: '',
                price: ''
            });
            addToast('Flight added successfully', 'success');
        } catch (err) {
            console.error("Error adding flight:", err);
            addToast('Failed to add flight', 'error');
        }
    };

    const handleInputChange = (e) => {
        setNewFlight({ ...newFlight, [e.target.name]: e.target.value });
    };

    const calculateStats = () => {
        const totalSales = bookings.reduce((sum, b) => b.status === 'confirmed' ? sum + (b.totalPrice || 0) : sum, 0);
        const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
        return { totalSales, confirmedBookings };
    };

    const stats = calculateStats();

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
            <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
            <p className="text-gray-400 mb-8">Welcome back, SkyHigh Admin</p>

            {/* Navigation Tabs */}
            <div className="flex space-x-2 bg-white/5 p-1 rounded-xl w-fit mb-8">
                {['dashboard', 'bookings', 'flights'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2.5 rounded-lg font-medium transition capitalize ${activeTab === tab
                            ? 'bg-blue-600 text-white shadow-lg'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="py-20">
                    <AirplaneLoader message="Loading dashboard..." fullScreen={false} />
                </div>
            ) : (
                <>
                    {activeTab === 'dashboard' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-[#1a1a1e] border border-white/5 p-6 rounded-2xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-gray-400 font-medium">Gross Sales</h3>
                                        <div className="bg-green-500/10 p-2 rounded-lg"><DollarSign className="h-6 w-6 text-green-500" /></div>
                                    </div>
                                    <div className="text-3xl font-bold text-white">${stats.totalSales.toLocaleString()}</div>
                                    <div className="text-sm text-green-400 mt-2 flex items-center"><TrendingUp className="h-3 w-3 mr-1" /> Dynamic</div>
                                </div>
                                <div className="bg-[#1a1a1e] border border-white/5 p-6 rounded-2xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-gray-400 font-medium">Total Bookings</h3>
                                        <div className="bg-blue-500/10 p-2 rounded-lg"><Users className="h-6 w-6 text-blue-500" /></div>
                                    </div>
                                    <div className="text-3xl font-bold text-white">{bookings.length}</div>
                                    <div className="text-sm text-blue-400 mt-2">All time</div>
                                </div>
                                <div className="bg-[#1a1a1e] border border-white/5 p-6 rounded-2xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-gray-400 font-medium">Active Flights</h3>
                                        <div className="bg-purple-500/10 p-2 rounded-lg"><Plane className="h-6 w-6 text-purple-500" /></div>
                                    </div>
                                    <div className="text-3xl font-bold text-white">{flights.length}</div>
                                    <div className="text-sm text-purple-400 mt-2">Scheduled routes</div>
                                </div>
                            </div>

                            {/* Charts */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-[#1a1a1e] border border-white/5 p-6 rounded-2xl">
                                    <h3 className="text-lg font-bold text-white mb-6">Revenue Trend (Weekly)</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={chartData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                                <XAxis dataKey="name" stroke="#666" />
                                                <YAxis stroke="#666" />
                                                <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
                                                <Line type="monotone" dataKey="sales" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                                <div className="bg-[#1a1a1e] border border-white/5 p-6 rounded-2xl">
                                    <h3 className="text-lg font-bold text-white mb-6">Weekly Sales</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                                <XAxis dataKey="name" stroke="#666" />
                                                <YAxis stroke="#666" />
                                                <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
                                                <Bar dataKey="sales" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'bookings' && (
                        <div className="bg-[#1a1a1e] border border-white/5 rounded-2xl overflow-hidden">
                            <table className="w-full text-left text-gray-400">
                                <thead className="bg-black/20 text-gray-200 uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-4">Booking Ref</th>
                                        <th className="px-6 py-4">User</th>
                                        <th className="px-6 py-4">Flight</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {bookings.map((booking) => (
                                        <tr key={booking.id} className="hover:bg-white/5 transition">
                                            <td className="px-6 py-4 font-medium text-white">{booking.trackingId}</td>
                                            <td className="px-6 py-4">
                                                <div className="text-white font-medium">{booking.userName}</div>
                                                <div className="text-xs text-gray-500">{booking.userId}</div>
                                                <div className="text-xs text-gray-500">{booking.passengers?.length || 1} Pax</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {booking.flightDetails.flightNo}
                                                <div className="text-xs text-blue-400">{booking.selectedDate}</div>
                                            </td>
                                            <td className="px-6 py-4 text-white font-medium">
                                                ${booking.totalPrice?.toLocaleString() || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${booking.status === 'confirmed' ? 'bg-green-500/10 text-green-400' :
                                                    booking.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
                                                        booking.status === 'cancelled' ? 'bg-gray-500/10 text-gray-400' :
                                                            'bg-red-500/10 text-red-400'
                                                    }`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {booking.status === 'pending' && (
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                                                            className="p-1 hover:bg-green-500/20 text-green-400 rounded transition"
                                                            title="Confirm"
                                                        >
                                                            <CheckCircle className="h-5 w-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(booking.id, 'rejected')}
                                                            className="p-1 hover:bg-red-500/20 text-red-400 rounded transition"
                                                            title="Reject"
                                                        >
                                                            <XCircle className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                )}
                                                {booking.status === 'confirmed' && (
                                                    <button
                                                        onClick={() => {
                                                            if (window.confirm('Are you sure you want to cancel this booking?')) {
                                                                handleUpdateStatus(booking.id, 'cancelled');
                                                            }
                                                        }}
                                                        className="p-1 hover:bg-red-500/20 text-red-400 rounded transition flex items-center space-x-1"
                                                        title="Cancel Booking"
                                                    >
                                                        <XCircle className="h-4 w-4" />
                                                        <span className="text-xs">Cancel</span>
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'flights' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-white">Flight Management</h2>
                                <button
                                    onClick={() => setShowAddFlight(!showAddFlight)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition"
                                >
                                    {showAddFlight ? <XCircle className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                                    <span>{showAddFlight ? "Cancel" : "Add Flight"}</span>
                                </button>
                            </div>

                            {showAddFlight && (
                                <motion.form
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-[#1a1a1e] border border-white/10 p-6 rounded-2xl mb-8 space-y-4"
                                    onSubmit={handleAddFlight}
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <input type="text" name="airlineName" placeholder="Airline Name" value={newFlight.airlineName} onChange={handleInputChange} required className="bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none" />
                                        <input type="text" name="flightNo" placeholder="Flight Number" value={newFlight.flightNo} onChange={handleInputChange} required className="bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none" />
                                        <input type="text" name="from" placeholder="From (e.g. New York)" value={newFlight.from} onChange={handleInputChange} required className="bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none" />
                                        <input type="text" name="to" placeholder="To (e.g. London)" value={newFlight.to} onChange={handleInputChange} required className="bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none" />
                                        <input type="time" name="departureTime" placeholder="Departure" value={newFlight.departureTime} onChange={handleInputChange} required className="bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none" />
                                        <input type="time" name="arrivalTime" placeholder="Arrival" value={newFlight.arrivalTime} onChange={handleInputChange} required className="bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none" />
                                        <input type="number" name="price" placeholder="Price ($)" value={newFlight.price} onChange={handleInputChange} required className="bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 focus:outline-none" />
                                    </div>
                                    <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg w-full">Save Flight</button>
                                </motion.form>
                            )}

                            <div className="grid gap-6">
                                {flights.map((flight) => (
                                    <div key={flight.id} className="bg-[#1a1a1e] border border-white/5 rounded-2xl p-6 flex justify-between items-center group hover:border-blue-500/30 transition">
                                        <div>
                                            <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition">{flight.airlineName} ({flight.flightNo})</h3>
                                            <p className="text-sm text-gray-400">{flight.from} - {flight.to}</p>
                                        </div>
                                        <div className="flex items-center space-x-6">
                                            <div className="text-right">
                                                <div className="text-white font-bold">${flight.price}</div>
                                                <div className="text-xs text-gray-500">{flight.departureTime}</div>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteFlight(flight.id)}
                                                className="p-2 hover:bg-red-500/20 text-gray-500 hover:text-red-400 rounded-lg transition"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminDashboard;
