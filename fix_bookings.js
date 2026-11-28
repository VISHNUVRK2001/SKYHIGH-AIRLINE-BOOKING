const fs = require('fs');
const path = require('path');

const bookingsPath = path.join(__dirname, 'server/data/bookings.json');

try {
    const data = fs.readFileSync(bookingsPath, 'utf8');
    const bookings = JSON.parse(data);
    let updated = false;

    bookings.forEach(b => {
        if (!b.totalPrice && b.flightDetails && b.flightDetails.price) {
            const count = b.passengers ? b.passengers.length : 1;
            b.totalPrice = b.flightDetails.price * count;
            // Default to economy_saver multiplier 1.0 if unknown
            console.log(`Updated booking ${b.id} with price ${b.totalPrice}`);
            updated = true;
        }
    });

    if (updated) {
        fs.writeFileSync(bookingsPath, JSON.stringify(bookings, null, 2));
        console.log("bookings.json updated successfully.");
    } else {
        console.log("No updates needed.");
    }

} catch (err) {
    console.error("Error updating bookings:", err);
}
