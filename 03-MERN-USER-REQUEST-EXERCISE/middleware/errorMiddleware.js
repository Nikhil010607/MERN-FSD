const errorMiddleware = (error, req, res, next) => {
  console.error('API ERROR:', error); // Add this line
  let status = error.statusCode || 500;
  let message = status >= 500 ? 'Internal server error' : (error.message || 'Internal server error');
  let errors;
  if (error.name === 'ValidationError') { status = 400; message = 'Validation failed'; errors = Object.values(error.errors).map((item) => item.message); }
  if (error.code === 11000) { status = 409; message = 'Email already exists'; }
  if (error.name === 'CastError') { status = 400; message = req.originalUrl.includes('/requests') ? 'Invalid request id' : 'Invalid user id'; }
  if (error.type === 'entity.parse.failed') { status = 400; message = 'Validation failed'; }
  if (status >= 500) message = 'Internal server error';
  const response = { success: false, message };
  if (errors) response.errors = errors;
  res.status(status).json(response);
};

module.exports = errorMiddleware;
