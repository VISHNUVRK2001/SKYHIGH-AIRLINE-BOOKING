const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

exports.generateTicket = (booking, user) => {
    return new Promise(async (resolve, reject) => {
        try {
            const doc = new PDFDocument({
                margin: 50,
                compress: false,
                info: {
                    Title: `Ticket-${booking.trackingId}`,
                    Subject: booking.trackingId,
                    Keywords: `Airline Ticket ${booking.trackingId}`,
                    Author: 'SkyHigh Airlines'
                }
            });
            let buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });

            const flight = booking.flightDetails || {};

            // Extract primary passenger and manifest details
            const rawPassengers = Array.isArray(booking.passengers) ? booking.passengers : [];
            const primaryPassenger = rawPassengers.length > 0
                ? (typeof rawPassengers[0] === 'object' && rawPassengers[0] !== null
                    ? rawPassengers[0]
                    : { name: String(rawPassengers[0]) })
                : null;

            const passengerName = (primaryPassenger && primaryPassenger.name && primaryPassenger.name.trim())
                ? primaryPassenger.name.trim()
                : (user?.name || 'Valued Passenger');

            const passportNumber = (primaryPassenger && primaryPassenger.passport && primaryPassenger.passport.trim())
                ? primaryPassenger.passport.trim().toUpperCase()
                : 'N/A';

            // Generate real QR code encoding tracking details
            const qrPayload = JSON.stringify({
                trackingId: booking.trackingId,
                flightNo: flight.flightNo || 'N/A',
                airline: flight.airlineName || 'Airline',
                from: flight.from || 'N/A',
                to: flight.to || 'N/A',
                date: booking.selectedDate || 'N/A',
                passenger: passengerName,
                passport: passportNumber,
                status: booking.status || 'confirmed'
            });

            let qrBuffer = null;
            try {
                qrBuffer = await QRCode.toBuffer(qrPayload, {
                    errorCorrectionLevel: 'M',
                    type: 'png',
                    width: 120,
                    margin: 1,
                    color: {
                        dark: '#0f172a',
                        light: '#ffffff'
                    }
                });
            } catch (qrErr) {
                console.error("QR Code generation error:", qrErr);
            }

            // Header Banner
            doc.rect(50, 45, 512, 60).fill('#1e293b');
            doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold').text('SkyHigh Airlines', 70, 58);
            doc.fontSize(11).font('Helvetica').fillColor('#94a3b8').text('Official Electronic Boarding Pass & E-Ticket', 70, 84);

            doc.fillColor('#000000');

            // Passenger & Booking Info (Left column)
            doc.fontSize(14).font('Helvetica-Bold').fillColor('#0f172a').text('PASSENGER & BOOKING DETAILS', 50, 125);
            doc.rect(50, 142, 370, 1).fill('#e2e8f0');

            // Row 1
            doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text('PASSENGER NAME', 50, 150);
            doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(passengerName, 50, 163, { width: 170, ellipsis: true });

            doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text('BOOKING TRACKING ID', 230, 150);
            doc.font('Helvetica-Bold').fontSize(12).fillColor('#2563eb').text(booking.trackingId, 230, 163);

            // Row 2
            doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text('PASSPORT NUMBER', 50, 185);
            doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(passportNumber, 50, 198);

            doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text('STATUS', 230, 185);
            const statusColor = booking.status === 'confirmed' ? '#16a34a' : (booking.status === 'pending' ? '#ca8a04' : '#dc2626');
            doc.font('Helvetica-Bold').fontSize(12).fillColor(statusColor).text(booking.status ? booking.status.toUpperCase() : 'CONFIRMED', 230, 198);

            // Row 3
            doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text('BOOKED BY (ACCOUNT)', 50, 220);
            doc.font('Helvetica').fontSize(10).fillColor('#334155').text(user?.name ? `${user.name} (${user.email || ''})` : 'Registered User', 50, 233, { width: 170, ellipsis: true });

            doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748b').text('CLASS / FARE', 230, 220);
            doc.font('Helvetica-Bold').fontSize(11).fillColor('#0f172a').text(booking.fareClass ? booking.fareClass.toUpperCase().replace('_', ' ') : 'ECONOMY', 230, 233);

            // Real QR Code Box (Right column)
            doc.rect(435, 125, 127, 140).fillAndStroke('#f8fafc', '#cbd5e1');
            if (qrBuffer) {
                doc.image(qrBuffer, 448, 133, { width: 100, height: 100 });
            } else {
                doc.rect(448, 133, 100, 100).stroke('#94a3b8');
            }
            doc.font('Helvetica-Bold').fontSize(8).fillColor('#334155').text('SCAN TO TRACK', 435, 238, { width: 127, align: 'center' });
            doc.font('Helvetica').fontSize(7).fillColor('#64748b').text(booking.trackingId, 435, 250, { width: 127, align: 'center' });

            // Flight Information Section
            doc.moveDown();
            doc.fontSize(14).font('Helvetica-Bold').fillColor('#0f172a').text('FLIGHT INFORMATION', 50, 290);
            doc.rect(50, 308, 512, 1).fill('#e2e8f0');

            doc.font('Helvetica-Bold').fontSize(10).fillColor('#64748b').text('AIRLINE', 50, 320);
            doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(flight.airlineName || 'SkyHigh Airlines', 50, 335);

            doc.font('Helvetica-Bold').fontSize(10).fillColor('#64748b').text('FLIGHT NO.', 230, 320);
            doc.font('Helvetica-Bold').fontSize(14).fillColor('#2563eb').text(flight.flightNo || 'SH-101', 230, 335);

            doc.font('Helvetica-Bold').fontSize(10).fillColor('#64748b').text('DATE OF TRAVEL', 410, 320);
            doc.font('Helvetica-Bold').fontSize(12).fillColor('#0f172a').text(booking.selectedDate || 'N/A', 410, 335);

            // Route block
            doc.rect(50, 365, 512, 60).fill('#f1f5f9');
            doc.font('Helvetica-Bold').fontSize(10).fillColor('#64748b').text('FROM (ORIGIN)', 70, 375);
            doc.font('Helvetica-Bold').fontSize(13).fillColor('#0f172a').text(flight.from || 'Origin Airport', 70, 392);
            doc.font('Helvetica').fontSize(11).fillColor('#64748b').text(`Departure: ${flight.departureTime || '00:00'}`, 70, 408);

            doc.font('Helvetica-Bold').fontSize(10).fillColor('#64748b').text('TO (DESTINATION)', 330, 375);
            doc.font('Helvetica-Bold').fontSize(13).fillColor('#0f172a').text(flight.to || 'Destination Airport', 330, 392);
            doc.font('Helvetica').fontSize(11).fillColor('#64748b').text(`Arrival: ${flight.arrivalTime || '00:00'}`, 330, 408);

            // Passengers list if any
            let currentY = 445;
            if (rawPassengers.length > 0) {
                doc.fontSize(13).font('Helvetica-Bold').fillColor('#0f172a').text('PASSENGERS MANIFEST', 50, currentY);
                doc.rect(50, currentY + 16, 512, 1).fill('#e2e8f0');
                currentY += 26;

                rawPassengers.forEach((p, idx) => {
                    const pName = typeof p === 'string' ? p : (p.name || `Passenger ${idx + 1}`);
                    const pPassport = typeof p === 'object' && p.passport ? `Passport: ${p.passport.toUpperCase()}` : '';
                    const pAge = typeof p === 'object' && p.age ? `Age: ${p.age}` : '';
                    const pSeat = typeof p === 'object' && p.seat ? `Seat: ${p.seat}` : '';
                    const details = [pPassport, pAge, pSeat].filter(Boolean).join('   |   ');

                    doc.font('Helvetica-Bold').fontSize(10).fillColor('#0f172a').text(`${idx + 1}. ${pName}`, 60, currentY);
                    if (details) {
                        doc.font('Helvetica').fontSize(9).fillColor('#64748b').text(details, 260, currentY);
                    }
                    currentY += 18;
                });
                currentY += 10;
            }

            // Footer Notice
            doc.rect(50, 680, 512, 45).fill('#f8fafc');
            doc.font('Helvetica-Bold').fontSize(9).fillColor('#334155').text('IMPORTANT TRAVEL INFORMATION', 65, 688);
            doc.font('Helvetica').fontSize(8).fillColor('#64748b').text('Please present this boarding pass and a valid government-issued photo ID at security and boarding.', 65, 702);
            doc.text('Thank you for flying with SkyHigh Airlines. Have a wonderful journey!', 65, 713);

            doc.end();
        } catch (err) {
            reject(err);
        }
    });
};
