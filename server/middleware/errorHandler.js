const { WeatherApiError } = require('../utils/weatherService');


function notFound(req, res, next) {
  res.status(404).json({ success: false, errors: [`Route not found: ${req.method} ${req.originalUrl}`] });
}


function errorHandler(err, req, res, next) {
  console.error(err.stack || err.message);

  if (err instanceof WeatherApiError) {
    return res.status(err.status).json({ success: false, errors: [err.message] });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, errors });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, errors: [`Invalid ${err.path}: ${err.value}`] });
  }

  if (err.response) {
    // Axios error from an upstream API (weather, YouTube, Google Maps)
    const status = err.response.status === 401 || err.response.status === 403 ? 502 : err.response.status || 502;
    const message =
      err.response.data?.message ||
      err.response.data?.error_message ||
      'An upstream API request failed';
    return res.status(status).json({ success: false, errors: [message] });
  }

  if (err.code === 'ECONNABORTED' || err.code === 'ENOTFOUND') {
    return res.status(503).json({ success: false, errors: ['Could not reach an external weather service. Please try again.'] });
  }

  res.status(err.status || 500).json({
    success: false,
    errors: [err.message || 'An unexpected server error occurred'],
  });
}

module.exports = { notFound, errorHandler };
