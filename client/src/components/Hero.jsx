import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Calendar, MapPin, AlertCircle, ArrowRight } from 'lucide-react';
import { airports, searchAirports } from '../data/airports';

const Hero = ({ onSearch }) => {
    const [searchParams, setSearchParams] = useState({
        from: '',
        to: '',
        date: '',
        passengers: 1
    });

    const [suggestions, setSuggestions] = useState({ from: [], to: [] });
    const [showSuggestions, setShowSuggestions] = useState({ from: false, to: false });
    const [validationError, setValidationError] = useState('');
    const wrapperRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions({ from: false, to: false });
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    const getAirportCode = (str) => {
        if (!str) return '';
        const match = str.match(/\(([^)]+)\)/);
        return match ? match[1].trim().toUpperCase() : str.trim().toUpperCase();
    };

    const handleChange = (e) => {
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
        const otherValue = searchParams[otherField];

        // Validation check: cannot select the same airport for Origin and Destination
        if (otherValue && getAirportCode(otherValue) === selectedCode) {
            setValidationError(`Origin and Destination cannot be the same (${airport.city} - ${airport.code}). Please choose a different airport.`);
            setShowSuggestions(prev => ({ ...prev, [field]: false }));
            return;
        }

        setValidationError('');
        setSearchParams(prev => ({ ...prev, [field]: `${airport.city} (${airport.code})` }));
        setShowSuggestions(prev => ({ ...prev, [field]: false }));
    };

    const handleSubmit = (e, openInNextPage = false) => {
        if (e && e.preventDefault) e.preventDefault();

        if (!searchParams.from || !searchParams.to) {
            setValidationError("Please specify both Origin (From) and Destination (To) airports.");
            return;
        }

        if (getAirportCode(searchParams.from) === getAirportCode(searchParams.to)) {
            setValidationError("Origin and Destination airports cannot be identical. Please select different airports.");
            return;
        }

        setValidationError('');
        onSearch(searchParams, openInNextPage);
    };

    return (
        <div className="relative h-screen flex items-center justify-center overflow-hidden">
            {/* Background with Overlay */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#0f0f12]"></div>
                <img
                    src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80"
                    alt="Airplane Wing"
                    className="w-full h-full object-cover"
                />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
                        Fly Like Never Before
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto font-light">
                        Experience premium air travel with seamless booking and world-class service.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl shadow-2xl max-w-4xl mx-auto"
                >
                    <form onSubmit={(e) => handleSubmit(e, false)} className="grid grid-cols-1 md:grid-cols-4 gap-4" ref={wrapperRef}>
                        <div className="relative group">
                            <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-400 transition z-10" />
                            <input
                                type="text"
                                name="from"
                                placeholder="From"
                                value={searchParams.from}
                                onChange={handleChange}
                                onFocus={() => searchParams.from && setShowSuggestions(prev => ({ ...prev, from: true }))}
                                autoComplete="off"
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition placeholder-gray-500 relative z-10"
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
                        <div className="relative group">
                            <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-400 transition z-10" />
                            <input
                                type="text"
                                name="to"
                                placeholder="To"
                                value={searchParams.to}
                                onChange={handleChange}
                                onFocus={() => searchParams.to && setShowSuggestions(prev => ({ ...prev, to: true }))}
                                autoComplete="off"
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition placeholder-gray-500 relative z-10"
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
                        <div className="relative group">
                            <Calendar className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-blue-400 transition" />
                            <input
                                type="date"
                                name="date"
                                value={searchParams.date}
                                onChange={handleChange}
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition placeholder-gray-500 [color-scheme:dark]"
                            />
                        </div>
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2"
                        >
                            <Search className="h-5 w-5" />
                            <span>Search Flights</span>
                        </button>
                    </form>

                    {/* Same Airport Validation Error */}
                    {validationError && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300 text-sm flex items-center space-x-2"
                        >
                            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                            <span>{validationError}</span>
                        </motion.div>
                    )}

                    {/* Optional: Load to Next Page */}
                    <div className="mt-3 flex justify-end">
                        <button
                            type="button"
                            onClick={(e) => handleSubmit(e, true)}
                            className="text-xs text-blue-400 hover:text-blue-300 transition flex items-center space-x-1.5 font-medium hover:underline py-1"
                        >
                            <span>Or search &amp; select on full Flights page</span>
                            <ArrowRight className="h-3 w-3" />
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Hero;
