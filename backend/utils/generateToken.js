const jwt = require('jsonwebtoken');

const generateToken = (id, sessionId, expiresIn = '30d') => {
  return jwt.sign({ id, sid: sessionId }, process.env.JWT_SECRET, {
    expiresIn,
  });
};

module.exports = generateToken;
