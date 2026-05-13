const { SystemSetting, OperationLog } = require('../models');
const { Op } = require('sequelize');

exports.getSettings = async (req, res) => {
  try {
    const settings = await SystemSetting.findAll();
    const mappedSettings = {};
    settings.forEach(s => {
      mappedSettings[s.key] = s.value;
    });

    return res.status(200).json({
      success: true,
      data: mappedSettings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const newSettings = req.body; // e.g., { delivery_fee: '6.0', service_phone: '400-000-000' }

    if (!newSettings || typeof newSettings !== 'object') {
      return res.status(400).json({ success: false, message: '设置数据格式无效' });
    }

    const logChanges = [];
    for (const [key, value] of Object.entries(newSettings)) {
      const setting = await SystemSetting.findOne({ where: { key } });
      if (setting) {
        if (setting.value !== String(value)) {
          logChanges.push(`${key}: [${setting.value}] -> [${value}]`);
          setting.value = String(value);
          await setting.save();
        }
      } else {
        await SystemSetting.create({ key, value: String(value) });
        logChanges.push(`新增设置 ${key}: [${value}]`);
      }
    }

    if (logChanges.length > 0) {
      // Write operation log
      await OperationLog.create({
        username: req.user.username,
        role: req.user.role,
        action: `更新系统设置: ${logChanges.join(', ')}`,
        ip: req.ip || '127.0.0.1'
      });
    }

    return res.status(200).json({
      success: true,
      message: '系统设置更新成功'
    });
  } catch (error) {
    console.error('Update settings error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.getLogs = async (req, res) => {
  try {
    const { username, role, action, page = 1, limit = 15 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (username) {
      where.username = { [Op.like]: `%${username}%` };
    }
    if (role) {
      where.role = role;
    }
    if (action) {
      where.action = { [Op.like]: `%${action}%` };
    }

    const { count, rows } = await OperationLog.findAndCountAll({
      where,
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
    console.error('Get logs error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};
