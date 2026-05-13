const { User, OperationLog } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

exports.getUsers = async (req, res) => {
  try {
    const { keyword, role, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (keyword) {
      where[Op.or] = [
        { username: { [Op.like]: `%${keyword}%` } },
        { nickname: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (role) {
      where.role = role;
    }
    if (status) {
      where.status = status;
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] }, // Never return passwords
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({
      success: true,
      data: {
        total: count,
        list: rows,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { username, password, nickname, role, status = 'active', avatar } = req.body;

    if (!username || !nickname || !role) {
      return res.status(400).json({ success: false, message: '请填写完整的账号信息' });
    }

    // Check uniqueness
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: '该用户名已存在，请换一个' });
    }

    const defaultPassword = password || '123456';
    const hashedPassword = bcrypt.hashSync(defaultPassword, 10);

    const defaultAvatars = {
      admin: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&q=80',
      operator: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop&q=80',
      deliveryman: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&q=80'
    };

    const user = await User.create({
      username,
      password: hashedPassword,
      nickname,
      role,
      status,
      avatar: avatar || defaultAvatars[role] || defaultAvatars.operator
    });

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `创建了新账户 ${username} (${nickname}, 角色: ${role})`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(201).json({
      success: true,
      message: '账号创建成功',
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: user.role,
        status: user.status,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { password, nickname, role, status, avatar } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: '账号不存在' });
    }

    // Do not allow deleting or changing superadmin
    if (user.username === 'admin' && req.user.username !== 'admin') {
      return res.status(403).json({ success: false, message: '无权修改超级管理员账户' });
    }

    if (password) {
      user.password = bcrypt.hashSync(password, 10);
    }
    if (nickname) user.nickname = nickname;
    if (role && user.username !== 'admin') user.role = role; // Superadmin role is immutable
    if (status && user.username !== 'admin') user.status = status; // Superadmin status is immutable
    if (avatar) user.avatar = avatar;

    await user.save();

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `修改了账户 ${user.username} (${user.nickname}) 的基本配置`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: '账号更新成功',
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: user.role,
        status: user.status,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: '账号不存在' });
    }

    if (user.username === 'admin') {
      return res.status(400).json({ success: false, message: '无法禁用超级管理员账号' });
    }

    const nextStatus = user.status === 'active' ? 'disabled' : 'active';
    user.status = nextStatus;
    await user.save();

    const statusText = nextStatus === 'active' ? '正常启用' : '禁用中';

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `更新了账户 ${user.username} (${user.nickname}) 状态：[${statusText}]`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: `账号已切换为${statusText}`,
      data: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Toggle status error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: '账号不存在' });
    }

    if (user.username === 'admin') {
      return res.status(400).json({ success: false, message: '超级管理员账号不可删除' });
    }

    await user.destroy();

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `删除了账户 ${user.username}`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: '账号已成功删除'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};
