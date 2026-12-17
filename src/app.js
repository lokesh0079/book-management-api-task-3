const express = require('express');
const bookRoutes = require('./routes/books');
const { jsonErrorHandler, notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Middleware to parse JSON request bodies
// This allows us to access req.body in our routes
app.use(express.json());

// Middleware to handle JSON parsing errors
app.use(jsonErrorHandler);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Book routes - all routes starting with /books
app.use('/books', bookRoutes);

// 404 handler for undefined routes
app.use(notFoundHandler);

// Centralized error handler (must be last)
app.use(errorHandler);

module.exports = app;