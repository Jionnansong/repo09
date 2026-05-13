const { Order, Shop, User, OperationLog, SystemSetting } = require('../models');
const { Op } = require('sequelize');

exports.getOrders = async (req, res) => {
  try {
    const { orderNo, status, shopId, deliverymanId, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (orderNo) {
      where.orderNo = { [Op.like]: `%${orderNo}%` };
    }
    if (status && status !== 'all') {
      where.status = status;
    }
    if (shopId) {
      where.shopId = shopId;
    }
    if (deliverymanId) {
      where.deliverymanId = deliverymanId === 'unassigned' ? null : deliverymanId;
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
      order: [['createdAt', 'DESC']],
      include: [
        { model: Shop, as: 'shop', attributes: ['id', 'name', 'phone', 'address'] },
        { model: User, as: 'deliveryman', attributes: ['id', 'nickname', 'username'] }
      ]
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
    console.error('Get orders error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { shopId, customerName, customerPhone, deliveryAddress, totalAmount } = req.body;

    if (!shopId || !customerName || !customerPhone || !deliveryAddress || !totalAmount) {
      return res.status(400).json({ success: false, message: '请填写完整的订单信息' });
    }

    const shop = await Shop.findByPk(shopId);
    if (!shop) {
      return res.status(404).json({ success: false, message: '选择的店铺不存在' });
    }

    if (shop.status === 'closed') {
      return res.status(400).json({ success: false, message: '该店铺已打烊，无法下单' });
    }

    // Get default delivery fee from settings
    const feeSetting = await SystemSetting.findOne({ where: { key: 'delivery_fee' } });
    const deliveryFee = feeSetting ? parseFloat(feeSetting.value) : 5.0;

    // Generate unique order number (WM + Timestamp + 4 random digits)
    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderNo = `WM${timestamp}${randomDigits}`;

    const newOrder = await Order.create({
      orderNo,
      shopId,
      customerName,
      customerPhone,
      deliveryAddress,
      totalAmount: parseFloat(totalAmount),
      deliveryFee,
      status: 'pending'
    });

    // Write operation log
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `手动创建了新订单 ${orderNo}`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(201).json({
      success: true,
      message: '订单创建成功',
      data: newOrder
    });
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.dispatchOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { deliverymanId } = req.body;

    if (!deliverymanId) {
      return res.status(400).json({ success: false, message: '请指定骑手进行调度' });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: '只能调度待接单的订单' });
    }

    const rider = await User.findOne({ where: { id: deliverymanId, role: 'deliveryman' } });
    if (!rider) {
      return res.status(404).json({ success: false, message: '指定的骑手不存在' });
    }

    if (rider.status === 'disabled') {
      return res.status(400).json({ success: false, message: '该骑手已被禁用，无法承接订单' });
    }

    // Assign rider and transition state
    order.deliverymanId = deliverymanId;
    order.status = 'accepted';
    await order.save();

    // Log action
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `调度订单 ${order.orderNo} 分配给骑手 ${rider.nickname}`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: '调度成功，骑手已接单',
      data: order
    });
  } catch (error) {
    console.error('Dispatch order error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'accepted', 'delivering', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: '无效的订单状态' });
    }

    const order = await Order.findByPk(id, {
      include: [{ model: User, as: 'deliveryman', attributes: ['nickname'] }]
    });

    if (!order) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }

    const oldStatus = order.status;
    order.status = status;
    
    // Reset deliveryman if status transitions back to pending
    if (status === 'pending') {
      order.deliverymanId = null;
    }
    
    await order.save();

    const statusChinese = {
      pending: '待接单',
      accepted: '已接单',
      delivering: '配送中',
      completed: '已送达',
      cancelled: '已取消'
    };

    // Log action
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `更新订单 ${order.orderNo} 状态：[${statusChinese[oldStatus]}] -> [${statusChinese[status]}]`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: `订单状态已更新为 ${statusChinese[status]}`,
      data: order
    });
  } catch (error) {
    console.error('Update status error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }

    await order.destroy();

    // Log action
    await OperationLog.create({
      username: req.user.username,
      role: req.user.role,
      action: `删除了订单 ${order.orderNo}`,
      ip: req.ip || '127.0.0.1'
    });

    return res.status(200).json({
      success: true,
      message: '订单删除成功'
    });
  } catch (error) {
    console.error('Delete order error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};
