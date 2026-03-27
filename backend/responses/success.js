module.exports = {
  success: (data) => ({ status: 'success', data }),
  error: (message) => ({ status: 'error', message })
};
