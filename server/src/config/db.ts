const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

const connectDB = async () => {
    try {
        if (process.env.MONGO_URI) {
            try {
                await mongoose.connect(process.env.MONGO_URI, {
                    serverSelectionTimeoutMS: 15000,
                    connectTimeoutMS: 15000
                });
                console.log('MongoDB Connected');
                return;
            } catch (err) {
                console.warn('Atlas connection failed, falling back to local MongoDB memory server:', err.message);
            }
        }

        mongod = await MongoMemoryServer.create();
        const localUri = mongod.getUri();
        await mongoose.connect(localUri, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });
        console.log('MongoDB Connected to local memory server');
    } catch (err) {
        console.error('MongoDB connection error:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;