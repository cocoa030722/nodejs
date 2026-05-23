const config = require('../config');

// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;

  res.status(status).json({
    error: {
      message: err.message || 'Internal Server Error',
      // 개발 환경에서만 스택 트레이스 노출
      ...(config.env === 'development' && { stack: err.stack }),
    },
  });
};
