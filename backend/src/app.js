const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/auth.routes');
const globalErrorHandler = require('./middlewares/error.middleware'); // We will define this next
const sweetRoutes = require('./routes/sweet.routes');


const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.NODE_ENV === 'development' ? '*' : 'YOUR_FRONTEND_URL',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));

app.use(express.json({ limit: '50mb' })); // for parsing application/json
app.use(express.urlencoded({ limit: '50mb',extended: true })); // for parsing application/x-www-form-urlencoded

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'UP', service: 'Sweet Shop Backend' });
});

app.use('/api/auth', authRoutes);

const authMiddleware = require('./middlewares/auth.middleware');
app.get('/api/protected', authMiddleware.protect, (req, res) => {
    res.status(200).json({ message: 'Access granted', user: req.user });
});
app.use('/api/sweets', sweetRoutes);
app.use(globalErrorHandler);

module.exports = app; 