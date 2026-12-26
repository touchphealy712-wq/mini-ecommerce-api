// Runs when no route matches the request
function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Route not found' });
}

// Every error ends up here, so all error responses look the same
function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    message = 'Invalid JSON in request body';
  } else if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'Email already exists';
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409;
    message = 'Cannot delete a category that still has products';
  }

  if (status === 500) {
    console.error(err);
    message = 'Internal server error'; // do not show database details
  }

  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };
