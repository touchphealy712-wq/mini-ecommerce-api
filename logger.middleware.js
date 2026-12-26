function logger(req, res, next) {
  console.log(`${new Date().toISOString()}  ${req.method} ${req.originalUrl}`);
  next(); // continue to the next step
}

module.exports = logger;
