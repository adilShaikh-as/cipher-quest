const rateLimit = require('express-rate-limit');

const submissionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 code runs/submissions per minute
  message: {
    success: false,
    message: 'Too many code executions. Please wait a minute before trying again.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { submissionLimiter };