const errorMiddleware = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors).map((item) => item.message).join(', ');
  }
  if (error.code === 11000) {
    statusCode = 409;
    message = 'Email already exists';
  }
  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON body';
  }

  res.status(statusCode).json({ error: { status: statusCode, message } });
};

module.exports = errorMiddleware;
