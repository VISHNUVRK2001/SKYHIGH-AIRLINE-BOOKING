const nodemailer = require('nodemailer');

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 5000
});

const hasEmailConfig = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

exports.sendBookingConfirmation = async (user, booking, pdfBuffer) => {
    try {
        if (!hasEmailConfig()) {
            console.log('Email skipped: EMAIL_USER or EMAIL_PASS not configured.');
            return false;
        }
        const mailOptions = {
            from: '"SkyHigh Airlines" <skyhigh@business.com>',
            to: user.email,
            subject: `Booking Confirmed - ${booking.trackingId}`,
            html: `
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h2>Booking Confirmation</h2>
                    <p>Dear ${user.name},</p>
                    <p>Your booking has been confirmed!</p>
                    <p><strong>Tracking ID:</strong> ${booking.trackingId}</p>
                    <p><strong>Flight:</strong> ${booking.flightDetails.flightNo} (${booking.flightDetails.from} to ${booking.flightDetails.to})</p>
                    <p><strong>Date:</strong> ${booking.selectedDate}</p>
                    <p>You can track your booking status here: <a href="${CLIENT_URL}/track/${booking.trackingId}">Track Booking</a></p>
                    <p>Please find your digital ticket attached.</p>
                    <br>
                    <p>Safe Travels,</p>
                    <p>SkyHigh Airlines Team</p>
                </div>
            `,
            attachments: [
                {
                    filename: `Ticket-${booking.trackingId}.pdf`,
                    content: pdfBuffer,
                    contentType: 'application/pdf'
                }
            ]
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

exports.sendBookingPendingEmail = async (user, booking) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: `Booking Request Received - ${booking.trackingId}`,
            html: `
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h2>Booking Request Received</h2>
                    <p>Dear ${user.name},</p>
                    <p>We have received your booking request. It is currently under review.</p>
                    <p><strong>Tracking ID:</strong> ${booking.trackingId}</p>
                    <p><strong>Flight:</strong> ${booking.flightDetails.flightNo} (${booking.flightDetails.from} to ${booking.flightDetails.to})</p>
                    <p><strong>Date:</strong> ${booking.selectedDate}</p>
                    <p>You can track your booking status here: <a href="http://localhost:5173/track/${booking.trackingId}">Track Booking</a></p>
                    <br>
                    <p>We will notify you once your booking is confirmed.</p>
                    <br>
                    <p>Thank you,</p>
                    <p>SkyHigh Airlines Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending pending email:', error);
        return false;
    }
};

exports.sendPasswordReset = async (email, resetToken) => {
    try {
        const resetLink = `http://localhost:5173/reset-password/${resetToken}`;
        const mailOptions = {
            from: '"SkyHigh Airlines" <skyhigh@business.com>',
            to: email,
            subject: 'Password Reset Request',
            html: `
                <div style="font-family: Arial, sans-serif;">
                    <h2>Password Reset</h2>
                    <p>You requested a password reset.</p>
                    <p>Click the link below to reset your password:</p>
                    <a href="${resetLink}">Reset Password</a>
                    <p>If you did not request this, please ignore this email.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending reset email:', error);
        return false;
    }
};
exports.sendBookingCancellation = async (user, booking) => {
    try {
        const mailOptions = {
            from: '"SkyHigh Airlines" <skyhigh@business.com>',
            to: user.email,
            subject: `Booking Cancelled - ${booking.trackingId}`,
            html: `
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h2>Booking Cancelled</h2>
                    <p>Dear ${user.name},</p>
                    <p>Your booking with reference <strong>${booking.trackingId}</strong> has been cancelled.</p>
                    <p><strong>Flight:</strong> ${booking.flightDetails.flightNo}</p>
                    <p><strong>Date:</strong> ${booking.selectedDate}</p>
                    <br>
                    <p>If you have any questions, please contact our support.</p>
                    <br>
                    <p>Regards,</p>
                    <p>SkyHigh Airlines Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending cancellation email:', error);
        return false;
    }
};
