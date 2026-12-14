const authService = require('../services/authService');
const {
  generateToken,
  setAuthCookies,
  clearAuthCookies,
} = require('../utils/generateToken');

async function register(req, res, next) {
  try {
    const user = await authService.registerUser(req.body);
    const token = generateToken(user);
    setAuthCookies(res, token);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const userDoc = await authService.loginUser(req.body);
    const token = generateToken(userDoc);
    setAuthCookies(res, token);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: { user: userDoc.toJSON() },
    });
  } catch (err) {
    next(err);
  }
}

async function logout(_req, res) {
  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
}

async function getMe(req, res) {
  res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: { user: req.user.toJSON() },
  });
}

module.exports = {
  register,
  login,
  logout,
  getMe,
};
