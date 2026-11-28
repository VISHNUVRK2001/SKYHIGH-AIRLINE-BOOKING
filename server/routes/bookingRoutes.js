const express = require('express');
const router = express.Router();
const { createBooking, getUserBookings, trackBooking, getAllBookings, updateBookingStatus, getTicketPdf, scanTicket } = require('../controllers/bookingController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');

// Public/User Routes
router.post('/', verifyToken, createBooking);
router.get('/user', verifyToken, getUserBookings);
router.post('/scan-ticket', scanTicket);
router.get('/track/:trackingId', trackBooking); // Public tracking
router.get('/ticket/:bookingId/pdf', getTicketPdf); // Public or Protected? Let's make it public for ease of tracking page access, or maybe verifyToken? Let's keep it open for now as per "Download digital ticket" from tracking page.

// Admin Routes
router.get('/all', verifyToken, authorizeRole('admin'), getAllBookings);
router.patch('/:id', verifyToken, authorizeRole('admin'), updateBookingStatus);

module.exports = router;
