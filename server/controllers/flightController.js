const { flights } = require('../services/dataService');
const { v4: uuidv4 } = require('uuid');

// Initialize with some real airline data if empty
if (flights.getAll().length === 0) {
    const mockFlights = [
        {
            id: uuidv4(),
            flightNo: 'BA-178',
            from: 'New York (JFK)',
            to: 'London (LHR)',
            departureTime: '18:00',
            arrivalTime: '06:00',
            price: 550,
            airlineName: 'British Airways'
        },
        {
            id: uuidv4(),
            flightNo: 'EK-002',
            from: 'London (LHR)',
            to: 'Dubai (DXB)',
            departureTime: '08:00',
            arrivalTime: '18:00',
            price: 450,
            airlineName: 'Emirates'
        },
        {
            id: uuidv4(),
            flightNo: 'AI-996',
            from: 'Dubai (DXB)',
            to: 'Mumbai (BOM)',
            departureTime: '20:00',
            arrivalTime: '01:00',
            price: 300,
            airlineName: 'Air India'
        },
        {
            id: uuidv4(),
            flightNo: 'SQ-421',
            from: 'Mumbai (BOM)',
            to: 'Singapore (SIN)',
            departureTime: '02:00',
            arrivalTime: '10:00',
            price: 400,
            airlineName: 'Singapore Airlines'
        },
        {
            id: uuidv4(),
            flightNo: 'QF-081',
            from: 'Singapore (SIN)',
            to: 'Sydney (SYD)',
            departureTime: '12:00',
            arrivalTime: '22:00',
            price: 600,
            airlineName: 'Qantas'
        }
    ];
    mockFlights.forEach(f => flights.create(f));
}

exports.getFlights = async (req, res) => {
    try {
        console.log("Fetching all flights...");
        const { from, to, date } = req.query;
        let flightList = flights.getAll();
        console.log(`Found ${flightList.length} flights.`);

        if (from) {
            flightList = flightList.filter(f => f.from.toLowerCase().includes(from.toLowerCase()) || f.from.includes(from.split('(')[1]?.replace(')', '')));
        }
        if (to) {
            flightList = flightList.filter(f => f.to.toLowerCase().includes(to.toLowerCase()) || f.to.includes(to.split('(')[1]?.replace(')', '')));
        }
        // Date filtering logic (Mock data usually has no specific date, but we can simulate unavailability if needed)
        // For now, we assume daily flights, so date query just confirms availability

        res.status(200).json(flightList);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching flights', error: error.message });
    }
};

exports.getFlightById = (req, res) => {
    try {
        const flight = flights.getById(req.params.id);
        if (!flight) {
            return res.status(404).json({ message: 'Flight not found' });
        }
        res.json(flight);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching flight', error: error.message });
    }
};

exports.createFlight = (req, res) => {
    try {
        const { flightNo, from, to, departureTime, arrivalTime, price, airlineName } = req.body;

        if (!flightNo || !from || !to || !price) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const newFlight = {
            id: uuidv4(),
            flightNo,
            from,
            to,
            departureTime,
            arrivalTime,
            price: Number(price),
            airlineName
        };

        const created = flights.create(newFlight);
        res.status(201).json(created);
    } catch (error) {
        res.status(500).json({ message: 'Error creating flight', error: error.message });
    }
};

exports.updateFlight = (req, res) => {
    try {
        const updated = flights.update(req.params.id, req.body);
        if (!updated) {
            return res.status(404).json({ message: 'Flight not found' });
        }
        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: 'Error updating flight', error: error.message });
    }
};

exports.deleteFlight = (req, res) => {
    try {
        const deleted = flights.delete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Flight not found' });
        }
        res.json({ message: 'Flight deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting flight', error: error.message });
    }
};

exports.searchFlights = (req, res) => {
    try {
        const { from, to, date } = req.body;

        if (!from || !to) {
            return res.status(400).json({ message: 'From and To locations are required' });
        }

        let allFlights = flights.getAll();

        // precise filtering
        let matchedFlights = allFlights.filter(f =>
            (f.from.toLowerCase().includes(from.toLowerCase()) || from.toLowerCase().includes(f.from.toLowerCase())) &&
            (f.to.toLowerCase().includes(to.toLowerCase()) || to.toLowerCase().includes(f.to.toLowerCase()))
        );

        if (matchedFlights.length === 0) {
            // Generate Mock Data
            console.log("No flights found. Generating mock flight for:", from, "to", to);

            const realAirlines = [
                { name: 'Emirates', prefix: 'EK' },
                { name: 'Qatar Airways', prefix: 'QR' },
                { name: 'Singapore Airlines', prefix: 'SQ' },
                { name: 'Air India', prefix: 'AI' },
                { name: 'IndiGo', prefix: '6E' },
                { name: 'Vistara', prefix: 'UK' },
                { name: 'British Airways', prefix: 'BA' },
                { name: 'Virgin Atlantic', prefix: 'VS' },
                { name: 'Air France', prefix: 'AF' },
                { name: 'Lufthansa', prefix: 'LH' },
                { name: 'Delta Air Lines', prefix: 'DL' },
                { name: 'United Airlines', prefix: 'UA' },
                { name: 'American Airlines', prefix: 'AA' },
                { name: 'Qantas', prefix: 'QF' },
                { name: 'Cathay Pacific', prefix: 'CX' },
                { name: 'All Nippon Airways', prefix: 'NH' },
                { name: 'Japan Airlines', prefix: 'JL' },
                { name: 'KLM Royal Dutch Airlines', prefix: 'KL' },
                { name: 'Etihad Airways', prefix: 'EY' },
                { name: 'Turkish Airlines', prefix: 'TK' },
                { name: 'Swiss International Air Lines', prefix: 'LX' },
                { name: 'Air Canada', prefix: 'AC' },
                { name: 'Korean Air', prefix: 'KE' },
                { name: 'Thai Airways', prefix: 'TG' },
                { name: 'Akasa Air', prefix: 'QP' },
                { name: 'SpiceJet', prefix: 'SG' },
                { name: 'flydubai', prefix: 'FZ' }
            ];

            const selectedAirline = realAirlines[Math.floor(Math.random() * realAirlines.length)];
            const randomPrice = Math.floor(Math.random() * (22000 - 3500 + 1)) + 3500;
            const randomFlightNo = `${selectedAirline.prefix}-${Math.floor(Math.random() * 899) + 100}`;

            // Generate random times
            const depHour = Math.floor(Math.random() * 24);
            const depMin = Math.floor(Math.random() * 60);
            const durHour = Math.floor(Math.random() * 12) + 1; // 1-12 hours duration

            const depTime = `${depHour.toString().padStart(2, '0')}:${depMin.toString().padStart(2, '0')}`;

            let arrHour = (depHour + durHour) % 24;
            const arrTime = `${arrHour.toString().padStart(2, '0')}:${depMin.toString().padStart(2, '0')}`;

            const newFlight = {
                id: uuidv4(),
                flightNo: randomFlightNo,
                from: from, // Use the user's input to ensure match
                to: to,     // Use the user's input to ensure match
                departureTime: depTime,
                arrivalTime: arrTime,
                price: randomPrice,
                airlineName: selectedAirline.name
            };

            flights.create(newFlight);
            matchedFlights = [newFlight];
        }

        res.json(matchedFlights);

    } catch (error) {
        res.status(500).json({ message: 'Error searching/generating flights', error: error.message });
    }
};

let worldAirports = null;
exports.getAirports = (req, res) => {
    try {
        if (!worldAirports) {
            const fs = require('fs');
            const path = require('path');
            const dataPath = path.join(__dirname, '../data/airports.json');
            if (fs.existsSync(dataPath)) {
                worldAirports = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
            } else {
                worldAirports = [];
            }
        }
        const { search, limit = 50 } = req.query;
        if (!search) {
            return res.json(worldAirports.slice(0, Number(limit)));
        }
        const q = search.toLowerCase().trim();
        const results = [];
        for (const a of worldAirports) {
            if (
                a.code.toLowerCase().includes(q) ||
                a.city.toLowerCase().includes(q) ||
                a.name.toLowerCase().includes(q) ||
                (a.country && a.country.toLowerCase().includes(q))
            ) {
                results.push(a);
                if (results.length >= Number(limit)) break;
            }
        }
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching airports', error: error.message });
    }
};
