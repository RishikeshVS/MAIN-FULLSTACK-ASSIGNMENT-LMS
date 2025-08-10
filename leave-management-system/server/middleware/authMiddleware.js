const jwt = require('jsonwebtoken');

// Verifies if token is valid and not expired.
// Extracts the userId and role from it.
// Makes them available on req.user for later use in controllers.

const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { userId, role }
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Allows or blocks access based on the user's role
const authorize = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
};

module.exports = {
  authenticate,
  authorize
};

