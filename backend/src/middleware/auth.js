// Middleware = a function that runs BEFORE your controller.
// It can stop the request (send an error) or let it continue with next().
const jwt = require("jsonwebtoken");

//checks if the person is logged in
function requireLogin(req, res, next) {
  // The client sends:  Authorization: Bearer <token>
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Please log in first." });
  }

  try {
    // If the token is fake or expired, jwt.verify throws an error.
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, username, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token. Please log in again." });
  }
}

// 2) Is the logged-in person an admin? (always use AFTER requireLogin)
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admins only." });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };
