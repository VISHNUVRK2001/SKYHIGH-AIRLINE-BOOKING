const { bookings, flights, users } = require('../services/dataService');
const { sendBookingConfirmation, sendBookingCancellation } = require('../services/emailService');
const { generateTicket } = require('../services/pdfService');
const { v4: uuidv4 } = require('uuid');

const generateTrackingId = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(100000 + Math.random() * 900000);
    return `AIR-${year}-${random}`;
};

exports.createBooking = async (req, res) => {
    try {
        const { flightId, selectedDate, passengers } = req.body;
        const userId = req.user.id;

        if (!flightId || !selectedDate) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const flight = flights.getById(flightId);
        if (!flight) {
            return res.status(404).json({ message: 'Flight not found' });
        }

        const booking = {
            id: uuidv4(),
            userId,
            flightId,
            flightDetails: flight, // Store snapshot of flight details
            selectedDate,
            passengers: passengers || [], // Array of { name, age, seat }
            totalPrice: req.body.totalPrice, // Include totalPrice
            fareClass: req.body.fareClass, // Include fareClass
            status: 'confirmed', // Default to confirmed
            trackingId: generateTrackingId(),
            createdAt: new Date().toISOString()
        };

        bookings.create(booking);

        // Send Confirmation Email with Ticket in background (never block HTTP response on SMTP)
        const user = users.getById(userId);
        if (user) {
            try {
                const pdfBuffer = await generateTicket(booking, user);
                sendBookingConfirmation(user, booking, pdfBuffer).catch(emailErr => {
                    console.error("Background email send error:", emailErr);
                });
            } catch (emailErr) {
                console.error("Failed to generate ticket or trigger email:", emailErr);
            }
        }

        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ message: 'Error creating booking', error: error.message });
    }
};

exports.getUserBookings = (req, res) => {
    try {
        const userBookings = bookings.filter(b => b.userId === req.user.id);
        res.json(userBookings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching bookings', error: error.message });
    }
};

exports.trackBooking = (req, res) => {
    try {
        const { trackingId } = req.params;
        const booking = bookings.findBy(b => b.trackingId === trackingId);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: 'Error tracking booking', error: error.message });
    }
};

exports.getAllBookings = (req, res) => {
    try {
        console.log("Fetching all bookings...");
        const allBookings = bookings.getAll().map(b => {
            const user = users.getById(b.userId);
            return {
                ...b,
                userName: user ? user.name : 'Unknown User',
                userEmail: user ? user.email : 'N/A'
            };
        });
        console.log(`Found ${allBookings.length} bookings.`);
        res.json(allBookings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all bookings', error: error.message });
    }
};

exports.updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'confirmed', 'rejected', 'cancelled'

        if (!['confirmed', 'rejected', 'cancelled'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const updatedBooking = bookings.update(id, { status });

        if (!updatedBooking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (status === 'confirmed') {
            const user = users.getById(updatedBooking.userId);
            if (user) {
                const pdfBuffer = await generateTicket(updatedBooking, user);
                sendBookingConfirmation(user, updatedBooking, pdfBuffer).catch(err => {
                    console.error("Background confirmation email error:", err);
                });
            }
        } else if (status === 'cancelled') {
            const user = users.getById(updatedBooking.userId);
            if (user) {
                sendBookingCancellation(user, updatedBooking).catch(err => {
                    console.error("Background cancellation email error:", err);
                });
            }
        }

        res.json(updatedBooking);
    } catch (error) {
        res.status(500).json({ message: 'Error updating booking', error: error.message });
    }
};

exports.getTicketPdf = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const booking = bookings.getById(bookingId);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Allow user to access their own booking, or admin
        // req.user is populated by verifyToken middleware if used
        // Public access via tracking page might need restrictions or special token
        // For now, let's assume this is a protected route or open for simplify since it's just a PDF
        // But better to check ownership if user is logged in

        const user = users.getById(booking.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found associated with booking' });
        }

        const pdfBuffer = await generateTicket(booking, user);

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="Ticket-${booking.trackingId}.pdf"`,
            'Content-Length': pdfBuffer.length
        });

        res.send(pdfBuffer);
    } catch (error) {
        res.status(500).json({ message: 'Error generating ticket', error: error.message });
    }
};

exports.scanTicket = async (req, res) => {
    try {
        const { fileData, qrContent } = req.body;
        let trackingId = null;

        if (qrContent) {
            try {
                const parsed = typeof qrContent === 'string' ? JSON.parse(qrContent) : qrContent;
                trackingId = parsed.trackingId || parsed.id;
            } catch {
                const match = String(qrContent).match(/AIR-\d{4}-\d{6}/i);
                trackingId = match ? match[0].toUpperCase() : String(qrContent).trim();
            }
        } else if (fileData) {
            try {
                const content = Buffer.from(fileData, 'base64').toString('utf8');
                const match = content.match(/AIR-\d{4}-\d{6}/i);
                if (match) {
                    trackingId = match[0].toUpperCase();
                }
            } catch (bufErr) {
                console.error("Buffer decode error:", bufErr);
            }
        }

        if (!trackingId) {
            return res.status(400).json({ message: 'Could not extract valid tracking ID or QR code from the uploaded ticket.' });
        }

        const booking = bookings.findBy(b => b.trackingId && b.trackingId.toUpperCase() === trackingId.toUpperCase());
        if (!booking) {
            return res.status(404).json({ message: `No active booking found for Reference ${trackingId}`, trackingId });
        }

        res.json({ success: true, trackingId, booking });
    } catch (error) {
        res.status(500).json({ message: 'Error scanning ticket', error: error.message });
    }
};
