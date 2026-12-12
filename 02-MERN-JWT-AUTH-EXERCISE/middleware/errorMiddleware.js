const errorMiddleware = (error, req, res, next) => {
  let status = error.statusCode || 500;
  let message = error.message || 'Internal server error';
  let errors;
  if (error.name === 'ValidationError') { status = 400; message = 'Validation failed'; errors = Object.values(error.errors).map((item) => item.message); }
  if (error.code === 11000) { status = 409; message = 'Email already exists'; }
  if (error.name === 'CastError') { status = 400; message = 'Invalid user id'; }
  if (error.type === 'entity.parse.failed') { status = 400; message = 'Validation failed'; }
  const response = { success: false, message };
  if (errors) response.errors = errors;
  res.status(status).json(response);
};

module.exports = errorMiddleware;
