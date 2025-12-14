require('dotenv').config(); 

const app = require('./app'); 
const dbConnect = require('./config/db');

const startServer = async () => {
    try {
        
        await dbConnect();

        
        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
            console.log('API documentation available at /api/health');
        });

    } catch (error) {
        console.error('FATAL ERROR: Failed to start server.');
        console.error('Reason:', error.message);

        process.exit(1); 
    }
};

startServer();