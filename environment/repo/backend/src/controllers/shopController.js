const { Shop, OperationLog } = require('../models');
const { Op } = require('sequelize');

exports.getShops = async (req, res) => {
  try {
    const { name, category, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (name) {
      where.name = { [Op.like]: `%${name}%` };
    }
    if (category) {
      where.category = { [Op.like]: `%${category}%` };
    }
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Shop.findAndCountAll({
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
    console.error('Get shops error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.createShop = async (req, res) => {
  try {
    const { name, category, address, phone, logo, status = 'open', rating = 5.0 } = req.body;

    if (!name || !category || !address || !phone) {
      return res.status(400).json({ success: false, message: '请填写完整的店铺信息' });
    }

    const defaultLogo = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop&q=80';

    const shop = await Shop.create({
      name,
      category,
      address,
      phone,
      logo: logo || defaultLogo,
      status,
      rating: parseFloat(rating)
    });

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `创建了新商铺 ${name}`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(201).json({
      success: true,
      message: '商铺创建成功',
      data: shop
    });
  } catch (error) {
    console.error('Create shop error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.updateShop = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, address, phone, logo, status, rating } = req.body;

    const shop = await Shop.findByPk(id);
    if (!shop) {
      return res.status(404).json({ success: false, message: '商铺不存在' });
    }

    if (name) shop.name = name;
    if (category) shop.category = category;
    if (address) shop.address = address;
    if (phone) shop.phone = phone;
    if (logo) shop.logo = logo;
    if (status) shop.status = status;
    if (rating !== undefined) shop.rating = parseFloat(rating);

    await shop.save();

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `修改了商铺 ${shop.name} 的基本信息`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: '商铺信息更新成功',
      data: shop
    });
  } catch (error) {
    console.error('Update shop error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const shop = await Shop.findByPk(id);
    if (!shop) {
      return res.status(404).json({ success: false, message: '商铺不存在' });
    }

    const nextStatus = shop.status === 'open' ? 'closed' : 'open';
    shop.status = nextStatus;
    await shop.save();

    const statusText = nextStatus === 'open' ? '营业中' : '已打烊';

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `更新了商铺 ${shop.name} 营业状态：改为 [${statusText}]`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: `商铺已切换为${statusText}`,
      data: shop
    });
  } catch (error) {
    console.error('Toggle shop status error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.deleteShop = async (req, res) => {
  try {
    const { id } = req.params;

    const shop = await Shop.findByPk(id);
    if (!shop) {
      return res.status(404).json({ success: false, message: '商铺不存在' });
    }

    await shop.destroy();

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `删除了商铺 ${shop.name}`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: '商铺已成功删除'
    });
  } catch (error) {
    console.error('Delete shop error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};
