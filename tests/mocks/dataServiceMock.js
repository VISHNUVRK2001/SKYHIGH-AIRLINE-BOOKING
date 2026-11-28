const mockDataStore = {
    users: [],
    flights: [],
    bookings: []
};

const resetStore = () => {
    mockDataStore.users = [
        { id: 'u1', name: 'Test User', email: 'test@example.com', password: 'hashed_secret', role: 'user', resetToken: null },
        { id: 'admin1', name: 'Admin User', email: 'admin@example.com', password: 'admin_hashed', role: 'admin' }
    ];
    mockDataStore.flights = [
        { id: 'f1', flightNo: 'TEST-101', from: 'CityA', to: 'CityB', price: 100, departureTime: '10:00', arrivalTime: '12:00', airlineName: 'TestAir' },
        { id: 'f2', flightNo: 'TEST-102', from: 'CityB', to: 'CityC', price: 200, departureTime: '14:00', arrivalTime: '16:00', airlineName: 'TestAir' }
    ];
    mockDataStore.bookings = [
        { id: 'b1', userId: 'u1', flightId: 'f1', status: 'confirmed', trackingId: 'AIR-2024-123456', passengers: [], totalPrice: 100 }
    ];
};

// Initialize
resetStore();

const createMockService = (collectionName) => ({
    getAll: jest.fn(() => mockDataStore[collectionName]),
    getById: jest.fn((id) => mockDataStore[collectionName].find(item => item.id === id)),
    findBy: jest.fn((predicate) => mockDataStore[collectionName].find(predicate)),
    filter: jest.fn((predicate) => mockDataStore[collectionName].filter(predicate)),
    create: jest.fn((item) => {
        mockDataStore[collectionName].push(item);
        return item;
    }),
    update: jest.fn((id, updates) => {
        const index = mockDataStore[collectionName].findIndex(item => item.id === id);
        if (index !== -1) {
            mockDataStore[collectionName][index] = { ...mockDataStore[collectionName][index], ...updates };
            return mockDataStore[collectionName][index];
        }
        return null;
    }),
    delete: jest.fn((id) => {
        const index = mockDataStore[collectionName].findIndex(item => item.id === id);
        if (index !== -1) {
            const deleted = mockDataStore[collectionName].splice(index, 1);
            return deleted[0];
        }
        return null;
    })
});

module.exports = {
    users: createMockService('users'),
    flights: createMockService('flights'),
    bookings: createMockService('bookings'),
    // Expose store and reset for tests
    mockDataStore,
    resetStore
};
