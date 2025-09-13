const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

console.log('JWT_SECRET:', process.env.JWT_SECRET);

exports.generateToken = (userId, isAdmin) => {
  return jwt.sign({ userId, isAdmin }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

exports.verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    console.error('JWT verification error:', err.message);
    return null;
  }
};
  