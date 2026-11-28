module.exports = {
    testEnvironment: 'node',
    moduleNameMapper: {
        '^uuid$': '<rootDir>/tests/mocks/uuid.js'
    },
    transform: {},
    testTimeout: 10000 // Increase timeout for 70 tests
};
