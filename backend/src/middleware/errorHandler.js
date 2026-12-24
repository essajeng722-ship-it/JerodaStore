// Runs when no route matched (e.g. GET /api/banana)
function notFound(req, res) {
  res.status(404).json({ error: "Route not found." });
}

// Runs when ANY error happens in a route or controller.
// Express 5 sends errors from async functions here automatically,
// so we don't need try/catch in every controller.
// (Express knows this is an error handler because it has 4 parameters.)
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err); // only log real server errors
  res.status(status).json({ error: err.message || "Something went wrong." });
}

module.exports = { notFound, errorHandler };
