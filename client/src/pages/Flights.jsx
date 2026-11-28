import { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Plane, Search, Calendar, MapPin, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { airports, searchAirports } from '../data/airports';
import AirplaneLoader from '../components/AirplaneLoader';

const Flights = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [flights, setFlights] = useState([]);
    const [filteredFlights, setFilteredFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [validationError, setValidationError] = useState('');
    const [searchParams, setSearchParams] = useState({
        from: '',
        to: '',
        date: ''
    });

    const [suggestions, setSuggestions] = useState({ from: [], to: [] });
    const [showSuggestions, setShowSuggestions] = useState({ from: false, to: false });
    const wrapperRef = useRef(null);

    const getAirportCode = (str) => {
        if (!str) return '';
        const match = str.match(/\(([^)]+)\)/);
        return match ? match[1].trim().toUpperCase() : str.trim().toUpperCase();
    };

    useEffect(() => {
        const query = new URLSearchParams(location.search);
        const qFrom = query.get('from') || '';
        const qTo = query.get('to') || '';
        const qDate = query.get('date') || '';

        if (qFrom || qTo || qDate) {
            setSearchParams({ from: qFrom, to: qTo, date: qDate });
        }

        fetchFlights(qFrom, qTo);

        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions({ from: false, to: false });
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [location.search, wrapperRef]);

    const fetchFlights = async (initialFrom = '', initialTo = '') => {
        setLoading(true);
        try {
            const res = await api.get('/flights');
            setFlights(res.data);

            if (initialFrom || initialTo) {
                const filtered = res.data.filter(flight => {
                    const matchFrom = !initialFrom || flight.from.toLowerCase().includes(initialFrom.toLowerCase());
                    const matchTo = !initialTo || flight.to.toLowerCase().includes(initialTo.toLowerCase());
                    return matchFrom && matchTo;
                });
                setFilteredFlights(filtered);
            } else {
                setFilteredFlights(res.data);
            }
        } catch (err) {
            console.error("Error fetching flights:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        const { name, value } = e.target;
        setSearchParams(prev => ({ ...prev, [name]: value }));
        setValidationError('');

        if (name === 'from' || name === 'to') {
            if (value.length > 0) {
                const filtered = searchAirports ? searchAirports(value, 30) : airports.slice(0, 30);
                setSuggestions(prev => ({ ...prev, [name]: filtered }));
                setShowSuggestions(prev => ({ ...prev, [name]: true }));
            } else {
                setShowSuggestions(prev => ({ ...prev, [name]: false }));
            }
        }
    };

    const handleSelectAirport = (field, airport) => {
        const selectedCode = airport.code.toUpperCase();
        const otherField = field === 'from' ? 'to' : 'from';
        const otherVal = searchParams[otherField];

        if (otherVal && getAirportCode(otherVal) === selectedCode) {
            setValidationError(`Origin and Destination cannot be the same (${airport.city} - ${airport.code}).`);
            setShowSuggestions(prev => ({ ...prev, [field]: false }));
            return;
        }

        setValidationError('');
        setSearchParams(prev => ({ ...prev, [field]: `${airport.city} (${airport.code})` }));
        setShowSuggestions(prev => ({ ...prev, [field]: false }));
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const { from, to, date } = searchParams;

        if (from && to && getAirportCode(from) === getAirportCode(to)) {
            setValidationError("Origin and Destination airports cannot be identical.");
            return;
        }

        setValidationError('');
        if (!from && !to && !date) {
            setFilteredFlights(flights);
            return;
        }

        const filtered = flights.filter(flight => {
            const matchFrom = !from || flight.from.toLowerCase().includes(from.toLowerCase());
            const matchTo = !to || flight.to.toLowerCase().includes(to.toLowerCase());
            return matchFrom && matchTo;
        });
        setFilteredFlights(filtered);
    };

    const handleBookClick = (flight) => {
        const queryParams = new URLSearchParams();
        if (searchParams.date) {
            queryParams.set('date', searchParams.date);
        }
        const qs = queryParams.toString();
        navigate(`/flights/${flight.id}${qs ? `?${qs}` : ''}`);
    };

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12 text-center"
            >
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600 mb-4">
                    Explore Flights
                </h1>
                <p className="text-gray-400 text-lg">Find your next destination with SkyHigh Airlines</p>
            </motion.div>

            {/* Search Bar */}
            <motion.form
                ref={wrapperRef}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                onSubmit={handleSearchSubmit}
                className="bg-[#1a1a1e] p-4 rounded-2xl border border-white/10 shadow-xl mb-12 flex flex-col md:flex-row gap-4 items-center relative z-20"
            >
                <div className="flex-1 relative w-full group">
                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5 group-focus-within:text-blue-500 transition" />
                    <input
                        type="text"
                        name="from"
                        placeholder="From"
                        value={searchParams.from}
                        onChange={handleSearchChange}
                        onFocus={() => searchParams.from && setShowSuggestions(prev => ({ ...prev, from: true }))}
                        autoComplete="off"
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition"
                    />
                    <AnimatePresence>
                        {showSuggestions.from && suggestions.from.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="absolute top-full left-0 w-full bg-[#1a1a1e] border border-white/10 rounded-xl mt-2 max-h-60 overflow-y-auto shadow-2xl z-50 custom-scrollbar"
                            >
                                {suggestions.from.map((airport, index) => (
                                    <div
                                        key={`${airport.code}-${index}`}
                                        onClick={() => handleSelectAirport('from', airport)}
                                        className="p-3 hover:bg-white/10 cursor-pointer border-b border-white/5 last:border-0"
                                    >
                                        <div className="font-bold text-white">{airport.city} ({airport.code})</div>
                                        <div className="text-xs text-gray-400">{airport.name}{airport.country ? ` • ${airport.country}` : ''}</div>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                <div className="flex-1 relative w-full group">
                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5 group-focus-within:text-blue-500 transition" />
                    <input
                        type="text"
                        name="to"
                        placeholder="To"
                        value={searchParams.to}
                        onChange={handleSearchChange}
                        onFocus={() => searchParams.to && setShowSuggestions(prev => ({ ...prev, to: true }))}
                        autoComplete="off"
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition"
                    />
                    <AnimatePresence>
                        {showSuggestions.to && suggestions.to.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="absolute top-full left-0 w-full bg-[#1a1a1e] border border-white/10 rounded-xl mt-2 max-h-60 overflow-y-auto shadow-2xl z-50 custom-scrollbar"
                            >
                                {suggestions.to.map((airport, index) => (
                                    <div
                                        key={`${airport.code}-${index}`}
                                        onClick={() => handleSelectAirport('to', airport)}
                                        className="p-3 hover:bg-white/10 cursor-pointer border-b border-white/5 last:border-0"
                                    >
                                        <div className="font-bold text-white">{airport.city} ({airport.code})</div>
                                        <div className="text-xs text-gray-400">{airport.name}{airport.country ? ` • ${airport.country}` : ''}</div>
                                    </div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                {/* 
                <div className="flex-1 relative w-full">
                    <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5" />
                    <input
                        type="date"
                        name="date"
                        value={searchParams.date}
                        onChange={handleSearchChange}
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500 transition"
                    />
                </div>
                */}
                <button
                    type="submit"
                    className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/20"
                >
                    <Search className="h-5 w-5" />
                    <span>Search</span>
                </button>
            </motion.form>

            {validationError && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-xl mx-auto -mt-8 mb-8 p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300 text-sm flex items-center space-x-2 justify-center"
                >
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                    <span>{validationError}</span>
                </motion.div>
            )}

            {loading ? (
                <div className="py-20">
                    <AirplaneLoader message="Finding best flights..." fullScreen={false} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                    {filteredFlights.length > 0 ? (
                        filteredFlights.map((flight, index) => (
                            <motion.div
                                key={flight.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-[#1a1a1e] border border-white/5 rounded-2xl p-6 hover:border-blue-500/50 transition duration-300 shadow-xl group"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition">
                                            <Plane className="h-6 w-6 text-blue-400 transform rotate-45" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-white group-hover:text-blue-400 transition">{flight.airlineName}</h3>
                                            <p className="text-xs text-gray-400">{flight.flightNo}</p>
                                        </div>
                                    </div>
                                    <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-sm font-medium border border-green-500/20">
                                        ${flight.price}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center mb-8 relative">
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-white">{flight.departureTime}</p>
                                        <p className="text-xs text-gray-500 uppercase mt-1 px-2 border border-white/10 rounded py-0.5">{flight.from.split('(')[1]?.replace(')', '') || flight.from.substring(0, 3)}</p>
                                    </div>

                                    <div className="flex-1 px-4 flex flex-col items-center">
                                        <div className="w-full h-[2px] bg-gray-700 relative">
                                            <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-3 h-3 bg-gray-600 rounded-full border-2 border-[#1a1a1e]"></div>
                                            <Plane className="h-3 w-3 text-gray-500 absolute left-1/2 -translate-x-1/2 -top-4" />
                                        </div>
                                        <p className="text-[10px] text-gray-500 mt-2">Direct</p>
                                    </div>

                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-white">{flight.arrivalTime}</p>
                                        <p className="text-xs text-gray-500 uppercase mt-1 px-2 border border-white/10 rounded py-0.5">{flight.to.split('(')[1]?.replace(')', '') || flight.to.substring(0, 3)}</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm text-gray-400 border-t border-white/5 pt-4">
                                        <span>Full Route</span>
                                        <span className="text-white">{flight.from} → {flight.to}</span>
                                    </div>

                                    <button
                                        onClick={() => handleBookClick(flight)}
                                        className="w-full mt-4 py-3 rounded-xl bg-white text-black font-bold hover:bg-blue-50 border border-transparent hover:border-blue-200 transition duration-200"
                                    >
                                        View Details & Book
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-20">
                            <p className="text-gray-400 text-lg">No flights found matching your criteria.</p>
                            <button
                                onClick={() => {
                                    setSearchParams({ from: '', to: '', date: '' });
                                    setFilteredFlights(flights);
                                }}
                                className="mt-4 text-blue-400 hover:text-blue-300 underline"
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Flights;
