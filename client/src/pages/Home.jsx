import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/Hero';
import BookingModal from '../components/BookingModal';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Plane, Star, ArrowRight, Calendar, Clock, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [flights, setFlights] = useState([]);
    const [filteredFlights, setFilteredFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [activeSearch, setActiveSearch] = useState(null);

    useEffect(() => {
        const fetchFlights = async () => {
            try {
                const res = await api.get('/flights');
                setFlights(res.data);
                setFilteredFlights(res.data);
            } catch (err) {
                console.error("Error fetching flights:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFlights();
    }, []);

    const handleSearch = async (params, openInFlightsPage = false) => {
        console.log("Search Params:", params, "openInFlightsPage:", openInFlightsPage);

        if (openInFlightsPage) {
            navigate(`/flights?from=${encodeURIComponent(params.from || '')}&to=${encodeURIComponent(params.to || '')}&date=${encodeURIComponent(params.date || '')}`);
            return;
        }

        if (!params || (!params.from && !params.to)) {
            setActiveSearch(null);
            setFilteredFlights(flights);
            return;
        }

        setLoading(true);
        setActiveSearch(params);
        try {
            const res = await api.post('/flights/search', {
                from: params.from,
                to: params.to,
                date: params.date
            });
            console.log("Search Results:", res.data);
            setFilteredFlights(res.data);

            // Smoothly scroll down to featured / search flight results
            setTimeout(() => {
                document.getElementById('flights-results')?.scrollIntoView({ behavior: 'smooth' });
            }, 150);
        } catch (err) {
            console.error("Error searching flights:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleResetSearch = () => {
        setActiveSearch(null);
        setFilteredFlights(flights);
    };

    const handleBookClick = (flight) => {
        const queryParams = new URLSearchParams();
        if (activeSearch?.date) {
            queryParams.set('date', activeSearch.date);
        }
        const qs = queryParams.toString();
        navigate(`/flights/${flight.id}${qs ? `?${qs}` : ''}`);
    };

    return (
        <div className="min-h-screen pb-20">
            <Hero onSearch={handleSearch} />

            <div id="flights-results" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 pt-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <div className="flex items-center space-x-2">
                            <Star className="h-6 w-6 text-yellow-500 fill-current" />
                            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                {activeSearch ? 'Search Flight Results' : 'Featured Flights'}
                            </h2>
                        </div>
                        {activeSearch && (
                            <p className="text-sm text-gray-400 mt-1">
                                Showing flights for <span className="text-white font-medium">{activeSearch.from}</span> → <span className="text-white font-medium">{activeSearch.to}</span>
                                {activeSearch.date && <> on <span className="text-blue-400 font-medium">{activeSearch.date}</span></>}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center space-x-3">
                        {activeSearch && (
                            <button
                                onClick={handleResetSearch}
                                className="flex items-center space-x-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl text-xs font-medium border border-white/10 transition"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reset Search</span>
                            </button>
                        )}
                        <button
                            onClick={() => {
                                if (activeSearch) {
                                    navigate(`/flights?from=${encodeURIComponent(activeSearch.from)}&to=${encodeURIComponent(activeSearch.to)}&date=${encodeURIComponent(activeSearch.date || '')}`);
                                } else {
                                    navigate('/flights');
                                }
                            }}
                            className="flex items-center space-x-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-xl transition text-sm font-medium"
                        >
                            <span>Open in Full Flights Page</span>
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center text-gray-400 py-16">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                        <p>Locating flights...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredFlights.length > 0 ? filteredFlights.map((flight) => (
                            <motion.div
                                key={flight.id}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="bg-[#1a1a1e] border border-white/5 rounded-2xl p-6 hover:border-blue-500/50 transition duration-300 shadow-xl flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-3 bg-blue-500/10 rounded-xl">
                                                <Plane className="h-6 w-6 text-blue-400 transform rotate-45" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-white">{flight.airlineName}</h3>
                                                <p className="text-xs text-blue-400 font-mono">{flight.flightNo}</p>
                                            </div>
                                        </div>
                                        <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-sm font-medium border border-green-500/20">
                                            ${flight.price}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center mb-6 relative">
                                        <div className="text-left">
                                            <p className="text-2xl font-bold text-white">{flight.departureTime}</p>
                                            <p className="text-xs text-gray-400 font-medium">{flight.from.split('(')[0]}</p>
                                            <p className="text-[11px] text-gray-500">{flight.from.split('(')[1]?.replace(')', '') || ''}</p>
                                        </div>

                                        <div className="flex-1 px-4 flex flex-col items-center">
                                            <div className="w-full h-[2px] bg-gray-700 relative">
                                                <div className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-[#1a1a1e]"></div>
                                            </div>
                                            <p className="text-[10px] text-gray-400 mt-2">Non-stop</p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-white">{flight.arrivalTime}</p>
                                            <p className="text-xs text-gray-400 font-medium">{flight.to.split('(')[0]}</p>
                                            <p className="text-[11px] text-gray-500">{flight.to.split('(')[1]?.replace(')', '') || ''}</p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleBookClick(flight)}
                                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition shadow-lg shadow-blue-600/20"
                                >
                                    Select Flight
                                </button>
                            </motion.div>
                        )) : (
                            <div className="col-span-3 text-center text-gray-400 py-16 bg-white/5 rounded-2xl border border-white/5">
                                <Plane className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                                <p className="text-lg font-medium text-white mb-1">No flights found matching your search</p>
                                <p className="text-sm text-gray-400 mb-4">Try choosing different travel dates or nearby airports.</p>
                                <button
                                    onClick={handleResetSearch}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition"
                                >
                                    View All Flights
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {selectedFlight && (
                <BookingModal
                    flight={selectedFlight}
                    user={user}
                    initialDate={activeSearch?.date || ''}
                    onClose={() => setSelectedFlight(null)}
                />
            )}
        </div>
    );
};

export default Home;
