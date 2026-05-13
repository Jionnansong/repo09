const jwt = require('jsonwebtoken');

const JWT_SECRET = 'takeout_delivery_secret_key_2026';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, nickname: user.nickname },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[2] ? authHeader.split(' ')[2] : (authHeader && authHeader.split(' ')[1]); // Supports "Bearer <token>" or direct "<token>"
  
  if (!token) {
    return res.status(401).json({ success: false, message: '未授权，请提供访问令牌' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: '登录已失效，请重新登录' });
    }
    req.user = user;
    next();
  });
}

module.exports = {
  generateToken,
  authenticateToken
};
