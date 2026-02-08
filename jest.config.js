process.env.MONGO_URI = 'mongodb://localhost:27017/e_comm_test';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'testsecret';
process.env.REDIS_URL = 'redis://localhost:6379';

module.exports = {
    testEnvironment: 'node',
    verbose: true,
    setupFilesAfterEnv: ['./tests/setup.js'],
};
