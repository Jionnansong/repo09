const bcrypt = require('bcryptjs');
const { User, OperationLog } = require('../models');
const { generateToken } = require('../utils/jwt');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, message: '请填写用户名和密码' });
    }

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }

    if (user.status === 'disabled') {
      return res.status(403).json({ success: false, message: '账号已被禁用，请联系管理员' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }

    // Generate token
    const token = generateToken(user);

    // Log operation
    await OperationLog.create({
      username: user.username,
      role: user.role,
      action: '登录系统管理后台',
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          role: user.role,
          avatar: user.avatar
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误，请稍后重试' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'username', 'nickname', 'role', 'status', 'avatar']
    });

    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};
