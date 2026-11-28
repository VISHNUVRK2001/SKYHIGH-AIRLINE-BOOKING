const express = require('express');
const router = express.Router();
const { getFlights, getFlightById, createFlight, updateFlight, deleteFlight, searchFlights, getAirports } = require('../controllers/flightController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');

router.get('/', getFlights);
router.get('/airports', getAirports);
router.post('/search', searchFlights);
router.get('/:id', getFlightById);

// Admin Routes
router.post('/', verifyToken, authorizeRole('admin'), createFlight);
router.put('/:id', verifyToken, authorizeRole('admin'), updateFlight);
router.delete('/:id', verifyToken, authorizeRole('admin'), deleteFlight);

module.exports = router;
