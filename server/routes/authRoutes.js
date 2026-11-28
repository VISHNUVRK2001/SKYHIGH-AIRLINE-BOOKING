const express = require('express');
const router = express.Router();
const { signup, login, logout, checkAuth, forgotPassword, resetPassword } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', verifyToken, checkAuth);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword); // Configured to take token in body


module.exports = router;
