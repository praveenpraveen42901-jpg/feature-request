const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

async function authenticate(req, _res, next) {
  try {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required. Please log in.');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new ApiError(401, 'TOKEN_EXPIRED', 'Session expired. Please log in again.');
      }
      throw new ApiError(401, 'INVALID_TOKEN', 'Invalid authentication token.');
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'User account no longer exists.');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authenticate;
