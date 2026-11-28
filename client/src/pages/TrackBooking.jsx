import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api, { API_BASE_URL } from '../api/axios';
import { motion } from 'framer-motion';
import { Search, Plane, Calendar, Clock, CheckCircle, XCircle, FileText, Upload, QrCode, AlertCircle, FileCheck, User } from 'lucide-react';
import AirplaneLoader from '../components/AirplaneLoader';
import jsQR from 'jsqr';

const TrackBooking = () => {
    const { id } = useParams();
    const [trackingId, setTrackingId] = useState(id || '');
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('input'); // 'input' or 'upload'
    const [scanMessage, setScanMessage] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (id) {
            handleTrack(id);
        }
    }, [id]);

    const handleTrack = async (tid) => {
        if (!tid) return;
        setLoading(true);
        setError('');
        setBooking(null);
        setScanMessage('');
        try {
            const res = await api.get(`/bookings/track/${tid.trim()}`);
            setBooking(res.data);
            setTrackingId(tid.trim());
        } catch (err) {
            setError(err.response?.data?.message || `Booking reference ${tid} not found.`);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        handleTrack(trackingId);
    };

    const extractTrackingIdFromText = (text) => {
        if (!text) return null;
        const match = text.match(/AIR-\d{4}-\d{6}/i);
        return match ? match[0].toUpperCase() : null;
    };

    const handleFileProcess = async (file) => {
        if (!file) return;

        setLoading(true);
        setError('');
        setScanMessage('');

        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp|gif)$/i.test(file.name);

        if (!isPdf && !isImage) {
            setError('Please upload a valid PDF ticket or ticket image (PNG, JPG, etc.).');
            setLoading(false);
            return;
        }

        // 1. Process as Image via Canvas + jsQR
        if (isImage) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = async () => {
                    try {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        canvas.width = img.width;
                        canvas.height = img.height;
                        ctx.drawImage(img, 0, 0, img.width, img.height);

                        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                        const code = jsQR(imageData.data, imageData.width, imageData.height);

                        if (code && code.data) {
                            console.log("Decoded QR Code:", code.data);
                            let detectedId = null;
                            try {
                                const parsed = JSON.parse(code.data);
                                detectedId = parsed.trackingId || parsed.id;
                            } catch {
                                detectedId = extractTrackingIdFromText(code.data) || code.data.trim();
                            }

                            if (detectedId) {
                                setScanMessage(`QR code scanned successfully! Reference: ${detectedId}`);
                                await handleTrack(detectedId);
                                return;
                            }
                        }

                        // Fallback: send image base64 to server scan endpoint
                        const base64Data = e.target.result.split(',')[1];
                        await sendToServerScan({ fileData: base64Data });
                    } catch (scanErr) {
                        console.error("Image scan error:", scanErr);
                        setError("Could not read QR code from image. Please ensure the ticket is clear and visible.");
                        setLoading(false);
                    }
                };
                img.onerror = () => {
                    setError("Failed to load uploaded image.");
                    setLoading(false);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
            return;
        }

        // 2. Process as PDF file
        if (isPdf) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const textContent = typeof e.target.result === 'string' ? e.target.result : new TextDecoder('latin1').decode(e.target.result);
                    const detectedId = extractTrackingIdFromText(textContent);

                    if (detectedId) {
                        setScanMessage(`Ticket recognized successfully! Tracking Ref: ${detectedId}`);
                        await handleTrack(detectedId);
                        return;
                    }

                    // Fallback to backend scan
                    const base64Reader = new FileReader();
                    base64Reader.onload = async (b64Event) => {
                        const b64Data = b64Event.target.result.split(',')[1];
                        await sendToServerScan({ fileData: b64Data });
                    };
                    base64Reader.readAsDataURL(file);
                } catch (pdfErr) {
                    console.error("PDF read error:", pdfErr);
                    setError("Could not extract booking details from PDF ticket.");
                    setLoading(false);
                }
            };
            reader.readAsArrayBuffer(file);
        }
    };

    const sendToServerScan = async (payload) => {
        try {
            const res = await api.post('/bookings/scan-ticket', payload);
            if (res.data && res.data.booking) {
                setBooking(res.data.booking);
                setTrackingId(res.data.trackingId);
                setScanMessage(`Ticket verified! Tracking Ref: ${res.data.trackingId}`);
            } else {
                setError('No matching booking found for this ticket.');
            }
        } catch (serverErr) {
            setError(serverErr.response?.data?.message || 'Could not detect tracking ID or QR code from the uploaded ticket.');
        } finally {
            setLoading(false);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileProcess(e.dataTransfer.files[0]);
        }
    };

    const downloadTicket = () => {
        if (booking) {
            const url = `${API_BASE_URL}/bookings/ticket/${booking.id}/pdf`;
            window.open(url, '_blank');
        }
    };

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-20">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl mx-auto"
            >
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-3">
                        Track Your Booking
                    </h1>
                    <p className="text-gray-400 text-sm">
                        Enter your tracking ID or upload your downloaded ticket to scan its QR code and view live flight status.
                    </p>
                </div>

                {/* Tabs: Manual ID vs Upload Ticket */}
                <div className="flex justify-center mb-8">
                    <div className="bg-black/40 p-1.5 rounded-2xl border border-white/10 flex space-x-2">
                        <button
                            type="button"
                            onClick={() => { setActiveTab('input'); setError(''); setScanMessage(''); }}
                            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-medium transition ${
                                activeTab === 'input'
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                                    : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            <Search className="h-4 w-4" />
                            <span>Enter Tracking ID</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => { setActiveTab('upload'); setError(''); setScanMessage(''); }}
                            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-medium transition ${
                                activeTab === 'upload'
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                                    : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            <QrCode className="h-4 w-4" />
                            <span>Upload Ticket / Scan QR</span>
                        </button>
                    </div>
                </div>

                {/* Tab 1: Manual Input */}
                {activeTab === 'input' && (
                    <form onSubmit={handleSubmit} className="mb-8">
                        <div className="relative group max-w-xl mx-auto flex items-center">
                            <input
                                type="text"
                                placeholder="Enter Tracking ID (e.g., AIR-2026-123456)"
                                value={trackingId}
                                onChange={(e) => setTrackingId(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-l-xl py-4 pl-6 pr-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition placeholder-gray-500 uppercase font-mono"
                            />
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-r-xl transition shadow-lg shadow-blue-600/20"
                            >
                                <Search className="h-5 w-5" />
                            </button>
                        </div>
                    </form>
                )}

                {/* Tab 2: Upload Ticket / QR Scanner */}
                {activeTab === 'upload' && (
                    <div className="mb-8 max-w-xl mx-auto">
                        <div
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${
                                dragActive
                                    ? 'border-blue-500 bg-blue-500/10'
                                    : 'border-white/20 hover:border-blue-400/50 bg-black/40 hover:bg-black/60'
                            }`}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,image/png,image/jpeg,image/jpg,image/webp"
                                className="hidden"
                                onChange={(e) => e.target.files?.[0] && handleFileProcess(e.target.files[0])}
                            />
                            <div className="p-4 bg-blue-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-400">
                                <Upload className="h-8 w-8" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-1">
                                Click or Drag &amp; Drop Ticket Here
                            </h3>
                            <p className="text-xs text-gray-400 max-w-md mx-auto mb-3">
                                Supports downloaded ticket PDF or ticket screenshots (PNG, JPG). The scanner will read the QR code or tracking reference automatically.
                            </p>
                            <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-400">
                                <QrCode className="h-3.5 w-3.5 text-blue-400" />
                                <span>Automatic QR Code Detection</span>
                            </span>
                        </div>
                    </div>
                )}

                {scanMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl text-center mb-6 flex items-center justify-center space-x-2 text-sm"
                    >
                        <FileCheck className="h-5 w-5 shrink-0" />
                        <span>{scanMessage}</span>
                    </motion.div>
                )}

                {loading && (
                    <div className="py-10">
                        <AirplaneLoader message="Scanning ticket and verifying booking status..." fullScreen={false} />
                    </div>
                )}

                {error && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl text-center mb-6 flex items-center justify-center space-x-2 text-sm"
                    >
                        <AlertCircle className="h-5 w-5 shrink-0" />
                        <span>{error}</span>
                    </motion.div>
                )}

                {booking && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-[#1a1a1e] border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
                    >
                        {/* Status Badge */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-white/10">
                            <div>
                                <span className="text-xs text-gray-400 uppercase tracking-widest font-mono">Tracking Reference</span>
                                <div className="text-xl font-mono font-bold text-blue-400 mt-0.5">{booking.trackingId}</div>
                            </div>
                            <span className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-bold ${
                                booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                                booking.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                                booking.status === 'cancelled' ? 'bg-gray-500/20 text-gray-400 border border-gray-500/30' :
                                'bg-red-500/20 text-red-400 border border-red-500/30'
                            }`}>
                                {booking.status === 'confirmed' ? <CheckCircle className="h-4 w-4" /> :
                                booking.status === 'pending' ? <Clock className="h-4 w-4" /> :
                                <XCircle className="h-4 w-4" />}
                                <span className="uppercase">{booking.status}</span>
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-2 font-semibold">Flight Route &amp; Carrier</h3>
                                <div className="text-2xl font-bold text-white mb-1">{booking.flightDetails?.airlineName || 'SkyHigh Airlines'}</div>
                                <div className="flex items-center space-x-2 text-blue-400 mb-4 font-mono font-bold text-sm">
                                    <Plane className="h-4 w-4 transform rotate-45" />
                                    <span>{booking.flightDetails?.flightNo}</span>
                                </div>
                                <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/5">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-400">Origin</span>
                                        <span className="text-white font-medium">{booking.flightDetails?.from}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-400">Destination</span>
                                        <span className="text-white font-medium">{booking.flightDetails?.to}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm pt-2 border-t border-white/5">
                                        <span className="text-gray-400">Total Fare</span>
                                        <span className="text-green-400 font-bold">${booking.totalPrice?.toLocaleString() || booking.flightDetails?.price || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t md:border-t-0 md:border-l border-white/10 md:pl-8 pt-6 md:pt-0 flex flex-col justify-between">
                                <div>
                                    <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-4 font-semibold">Schedule &amp; Times</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-3 text-sm">
                                            <Calendar className="h-4 w-4 text-blue-400" />
                                            <div>
                                                <span className="text-xs text-gray-500 block">Date of Travel</span>
                                                <span className="text-white font-medium">{booking.selectedDate}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3 text-sm">
                                            <Clock className="h-4 w-4 text-blue-400" />
                                            <div>
                                                <span className="text-xs text-gray-500 block">Departure</span>
                                                <span className="text-white font-medium">{booking.flightDetails?.departureTime}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3 text-sm">
                                            <Clock className="h-4 w-4 text-blue-400" />
                                            <div>
                                                <span className="text-xs text-gray-500 block">Arrival</span>
                                                <span className="text-white font-medium">{booking.flightDetails?.arrivalTime}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {booking.status === 'confirmed' && (
                                    <button
                                        onClick={downloadTicket}
                                        className="mt-6 w-full bg-white hover:bg-gray-200 text-black font-bold py-3 px-6 rounded-xl transition flex items-center justify-center space-x-2 shadow-lg"
                                    >
                                        <FileText className="h-5 w-5" />
                                        <span>Download E-Ticket (PDF)</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Passenger Details Section */}
                        {booking.passengers && booking.passengers.length > 0 && (
                            <div className="mt-8 pt-6 border-t border-white/10">
                                <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-3 font-semibold flex items-center space-x-2">
                                    <User className="h-4 w-4 text-blue-400" />
                                    <span>Passenger Details ({booking.passengers.length})</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {booking.passengers.map((p, idx) => (
                                        <div key={idx} className="bg-white/5 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                                            <div>
                                                <div className="text-sm font-bold text-white">
                                                    {typeof p === 'string' ? p : (p.name || `Passenger ${idx + 1}`)}
                                                </div>
                                                <div className="text-xs text-gray-400 mt-0.5 font-mono">
                                                    {typeof p === 'object' && p.passport ? `Passport: ${p.passport.toUpperCase()}` : 'Passport: N/A'}
                                                </div>
                                            </div>
                                            {typeof p === 'object' && p.age && (
                                                <span className="text-xs bg-white/5 px-2.5 py-1 rounded-full text-gray-300 border border-white/10">
                                                    Age {p.age}
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default TrackBooking;
