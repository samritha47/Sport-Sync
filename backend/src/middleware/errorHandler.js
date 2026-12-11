import logger from '../utils/logger.js';

export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}

export function errorHandler(error, req, res, next) {
  logger.error(error.message, { path: req.originalUrl, stack: error.stack });
  const status = error.name === 'ZodError' ? 400 : (error.statusCode || error.status || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500));
  res.status(status).json({
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV !== 'production' ? { stack: error.stack } : {})
  });
}
