const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const corsOptions = {
  origin: ['http://localhost:5173', 'http://localhost:3000'], // Allows both Vite and standard React ports
  optionsSuccessStatus: 200,
  credentials: true
};
module.exports = { helmet: helmet(), apiLimiter, corsConfig: cors(corsOptions) };