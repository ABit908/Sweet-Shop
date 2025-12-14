const mongoose = require('mongoose');

require('dotenv').config(); 

const dbConnect = async () => {

    const isTestEnv = process.env.NODE_ENV === 'test';
    const DB_URI = isTestEnv 
        ? process.env.TEST_DB_URI 
        : process.env.MONGO_URI;
        
    if (!DB_URI) {
        console.error('FATAL ERROR: MONGO_URI or TEST_DB_URI is not defined in the environment variables.');
        process.exit(1);
    }
        
    try {
        await mongoose.connect(DB_URI);
        console.log(`MongoDB connected successfully to ${isTestEnv ? 'TEST' : 'MAIN'} database.`);
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = dbConnect;