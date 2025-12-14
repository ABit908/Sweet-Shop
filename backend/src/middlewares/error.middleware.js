const globalErrorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    if (err.name === 'ValidationError') {
        statusCode = 400; 
        message = Object.values(err.errors).map(val => val.message).join(', ');
    } else if (err.code && err.code === 11000) {
        statusCode = 409; 
        const field = Object.keys(err.keyValue)[0];
        message = `${field.charAt(0).toUpperCase() + field.slice(1)} is already in use.`;
    }

    console.error(`[${statusCode}] ${message}: ${err.stack}`);

    res.status(statusCode).json({
        status: 'error',
        message: message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};

module.exports = globalErrorHandler;