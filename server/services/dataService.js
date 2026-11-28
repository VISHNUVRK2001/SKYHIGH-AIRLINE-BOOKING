const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}

class DataService {
    constructor(filename, defaultData = []) {
        this.filepath = path.join(DATA_DIR, filename);
        this.data = defaultData;
        this.load();
        if (filename === 'flights.json' && this.data.length === 0) {
            this.seedFlights();
        }
    }

    seedFlights() {
        const mockFlights = [
            { id: '1', airlineName: 'British Airways', flightNo: 'BA-178', from: 'New York (JFK)', to: 'London (LHR)', departureTime: '10:00', arrivalTime: '22:00', price: 550 },
            { id: '2', airlineName: 'Virgin Atlantic', flightNo: 'VS-004', from: 'London (LHR)', to: 'New York (JFK)', departureTime: '14:00', arrivalTime: '18:00', price: 600 },
            { id: '3', airlineName: 'Qantas', flightNo: 'QF-011', from: 'Sydney (SYD)', to: 'Los Angeles (LAX)', departureTime: '12:00', arrivalTime: '08:00', price: 900 },
            { id: '4', airlineName: 'Emirates', flightNo: 'EK-201', from: 'Dubai (DXB)', to: 'New York (JFK)', departureTime: '08:00', arrivalTime: '14:00', price: 1200 },
            { id: '5', airlineName: 'Qatar Airways', flightNo: 'QR-505', from: 'Doha (DOH)', to: 'Paris (CDG)', departureTime: '09:00', arrivalTime: '15:00', price: 850 },
            { id: '6', airlineName: 'American Airlines', flightNo: 'AA-100', from: 'New York (JFK)', to: 'London (LHR)', departureTime: '18:00', arrivalTime: '06:00', price: 580 },
            { id: '7', airlineName: 'Lufthansa', flightNo: 'LH-400', from: 'Frankfurt (FRA)', to: 'New York (JFK)', departureTime: '10:00', arrivalTime: '13:00', price: 700 },
            { id: '8', airlineName: 'Air France', flightNo: 'AF-006', from: 'Paris (CDG)', to: 'New York (JFK)', departureTime: '14:00', arrivalTime: '16:30', price: 720 },
            { id: '9', airlineName: 'Singapore Airlines', flightNo: 'SQ-26', from: 'Singapore (SIN)', to: 'Frankfurt (FRA)', departureTime: '23:00', arrivalTime: '06:00', price: 1100 },
            { id: '10', airlineName: 'Cathay Pacific', flightNo: 'CX-806', from: 'Hong Kong (HKG)', to: 'Chicago (ORD)', departureTime: '11:00', arrivalTime: '13:00', price: 950 },
            { id: '11', airlineName: 'All Nippon Airways', flightNo: 'NH-10', from: 'Tokyo (NRT)', to: 'New York (JFK)', departureTime: '16:00', arrivalTime: '15:00', price: 1050 },
            { id: '12', airlineName: 'Delta Air Lines', flightNo: 'DL-040', from: 'Sydney (SYD)', to: 'Los Angeles (LAX)', departureTime: '10:00', arrivalTime: '06:00', price: 1300 }
        ];
        this.data = mockFlights;
        this.save();
        console.log('Seeded flights.json with real airline data');
    }

    load() {
        if (fs.existsSync(this.filepath)) {
            try {
                const fileData = fs.readFileSync(this.filepath, 'utf8');
                this.data = JSON.parse(fileData);
            } catch (err) {
                console.error(`Error reading ${this.filepath}:`, err);
                this.data = [];
            }
        } else {
            this.save();
        }
    }

    save() {
        try {
            fs.writeFileSync(this.filepath, JSON.stringify(this.data, null, 2));
        } catch (err) {
            console.error(`Error writing ${this.filepath}:`, err);
        }
    }

    getAll() {
        return this.data;
    }

    getById(id) {
        return this.data.find(item => item.id === id);
    }

    findBy(predicate) {
        return this.data.find(predicate);
    }

    filter(predicate) {
        return this.data.filter(predicate);
    }

    create(item) {
        this.data.push(item);
        this.save(); // Synchronous write ensures data is on disk before next op
        return item;
    }

    update(id, updates) {
        const index = this.data.findIndex(item => item.id === id);
        if (index !== -1) {
            this.data[index] = { ...this.data[index], ...updates };
            this.save();
            return this.data[index];
        }
        return null;
    }

    delete(id) {
        const index = this.data.findIndex(item => item.id === id);
        if (index !== -1) {
            const deleted = this.data.splice(index, 1);
            this.save();
            return deleted[0];
        }
        return null;
    }
}

// Singleton instances for each collection
const users = new DataService('users.json');
const flights = new DataService('flights.json');
const bookings = new DataService('bookings.json');

module.exports = {
    users,
    flights,
    bookings
};
