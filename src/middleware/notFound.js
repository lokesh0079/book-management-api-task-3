// 404 Not Found Middleware
// Handles requests to non-existent routes

function notFound(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist`
  });
}

module.exports = notFound;