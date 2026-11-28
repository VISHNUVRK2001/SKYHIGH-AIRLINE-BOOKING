const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { users } = require('../services/dataService');
const { v4: uuidv4 } = require('uuid');
const { sendPasswordReset } = require('../services/emailService');

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET || 'secret_key',
        { expiresIn: '1d' }
    );
};

exports.signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const existingUser = users.findBy(user => user.email === email);
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = {
            id: uuidv4(),
            name,
            email,
            password: hashedPassword,
            role: 'user', // Default role
            createdAt: new Date().toISOString()
        };

        users.create(newUser);

        const token = generateToken(newUser);

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });

        res.status(201).json({
            message: 'User registered successfully',
            user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Hardcoded Admin Check
        if (email === 'skyhighadmin@gmail.com' && password === 'skyhighadmin') {
            console.log("Admin Login - Signing token with secret:", process.env.JWT_SECRET ? "Env Secret" : "Fallback");
            const token = jwt.sign({ id: 'admin-id', role: 'admin', email }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '1d' });

            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 24 * 60 * 60 * 1000 // 1 day
            });

            return res.status(200).json({
                message: 'Admin login successful',
                user: { id: 'admin-id', name: 'SkyHigh Admin', email, role: 'admin' }
            });
        }

        if (!email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const user = users.findBy(u => u.email === email);
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = generateToken(user);

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            message: 'Login successful',
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.logout = (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
};

exports.checkAuth = (req, res) => {
    // Middleware will handle verification, if we reach here, user is auth
    res.json({ user: req.user });
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = users.findBy(u => u.email === email);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const resetToken = uuidv4();
        // Store token in user record with expiry (simple approach for mock)
        // In real app, store hash of token
        const resetTokenExpiry = Date.now() + 3600000; // 1 hour

        users.update(user.id, { resetToken, resetTokenExpiry });

        await sendPasswordReset(email, resetToken);

        res.json({ message: 'Password reset email sent' });
    } catch (error) {
        res.status(500).json({ message: 'Error sending email', error: error.message });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body; // Token from body or params? Requirement says /reset-password/:token in URL, but usually POST body. 
        // Logic: Frontend page gets token from URL, sends it in body.

        if (!newPassword) {
            return res.status(400).json({ message: 'New password is required' });
        }

        // Find user by token and check expiry
        const user = users.findBy(u => u.resetToken === token && u.resetTokenExpiry > Date.now());

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        users.update(user.id, {
            password: hashedPassword,
            resetToken: null,
            resetTokenExpiry: null
        });

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error resetting password', error: error.message });
    }
};
