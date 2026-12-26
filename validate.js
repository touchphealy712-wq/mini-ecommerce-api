// Create an error that carries an HTTP status code
function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// The ID in the URL must be a positive whole number
function checkId(value) {
  if (!/^[1-9]\d*$/.test(value)) throw httpError(400, 'ID must be a positive integer');
  return Number(value);
}

// Required text with a maximum length
function checkText(value, field, max) {
  if (typeof value !== 'string' || !value.trim()) throw httpError(400, `${field} is required`);
  if (value.trim().length > max) throw httpError(400, `${field} must be at most ${max} characters`);
  return value.trim();
}

// Optional text: returns null when not sent
function checkOptionalText(value, field, max) {
  if (value === undefined || value === null || value === '') return null;
  return checkText(value, field, max);
}

module.exports = { httpError, checkId, checkText, checkOptionalText };
