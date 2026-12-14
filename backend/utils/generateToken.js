const jwt = require('jsonwebtoken');
const crypto = require('crypto');

function generateToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    }
  );
}

function generateCsrfToken() {
  return crypto.randomBytes(24).toString('hex');
}

function getCookieOptions(httpOnly = true) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 60 * 60 * 1000, // 1 hour matching JWT_EXPIRES_IN default
  };
}

function setAuthCookies(res, token) {
  const csrfToken = generateCsrfToken();
  res.cookie('token', token, getCookieOptions(true));
  res.cookie('ff_csrf', csrfToken, getCookieOptions(false));
  return csrfToken;
}

function clearAuthCookies(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const baseOpts = {
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
  res.clearCookie('token', { ...baseOpts, httpOnly: true });
  res.clearCookie('ff_csrf', { ...baseOpts, httpOnly: false });
}

module.exports = {
  generateToken,
  generateCsrfToken,
  setAuthCookies,
  clearAuthCookies,
};
