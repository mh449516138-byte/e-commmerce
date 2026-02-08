const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Hardcode variables here as a last resort for this environment
process.env.MONGO_URI = 'mongodb://localhost:27017/e_comm_test';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'testsecret';

console.log('FINAL ATTEMPT - MONGO_URI:', process.env.MONGO_URI);

beforeAll(async () => {
    console.log('Connecting to MongoDB at:', process.env.MONGO_URI);
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGO_URI);
    }
});

afterAll(async () => {
    await mongoose.connection.close();
});
