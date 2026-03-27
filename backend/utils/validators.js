// Validation utilities
module.exports = {
  validateEmail: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
  validateUsername: (username) => username.length >= 3,
  validateScore: (score) => typeof score === 'number' && score >= 0
};
