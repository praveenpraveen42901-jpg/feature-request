const User = require('../models/User');
const ApiError = require('../utils/ApiError');

async function registerUser({ name, email, password, role }) {
  if (role && role.toUpperCase() !== 'USER') {
    throw new ApiError(
      403,
      'ROLE_ASSIGNMENT_FORBIDDEN',
      'Self-registration as ADMIN is not permitted.'
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(
      409,
      'DUPLICATE_EMAIL',
      'An account with this email already exists.'
    );
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'USER',
  });

  return user.toJSON();
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  return user;
}

module.exports = {
  registerUser,
  loginUser,
};
