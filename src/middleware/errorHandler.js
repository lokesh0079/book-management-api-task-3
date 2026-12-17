// Centralized error handling middleware
// Handles different types of errors and returns appropriate responses

// Handle JSON parsing errors (malformed JSON)
function jsonErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid JSON format in request body'
    });
  }
  next(err);
}

// Handle 404 - Route not found
function notFoundHandler(req, res, next) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist`
  });
}

// General error handler - catches all unhandled errors
function errorHandler(err, req, res, next) {
  console.error('Error:', err);
  
  // Default error response
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    error: statusCode === 500 ? 'Internal Server Error' : 'Error',
    message: process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred' 
      : message
  });
}

module.exports = {
  jsonErrorHandler,
  notFoundHandler,
  errorHandler
};