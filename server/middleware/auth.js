const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please log in' });
  }
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).userId;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please log in again' });
  }
};
