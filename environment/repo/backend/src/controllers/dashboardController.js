const { Op } = require('sequelize');
const { Order, Shop, User, sequelize } = require('../models');

exports.getStats = async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // 1. Core KPIs
    // Total Revenue (all completed orders)
    const totalRevenueResult = await Order.sum('totalAmount', { where: { status: 'completed' } }) || 0;
    
    // Today's Revenue (completed today)
    const todayRevenueResult = await Order.sum('totalAmount', {
      where: {
        status: 'completed',
        updatedAt: { [Op.between]: [todayStart, todayEnd] }
      }
    }) || 0;

    // Total Orders count
    const totalOrdersCount = await Order.count();

    // Today's Orders count (created today)
    const todayOrdersCount = await Order.count({
      where: {
        createdAt: { [Op.between]: [todayStart, todayEnd] }
      }
    });

    // Active Shops
    const activeShopsCount = await Shop.count({ where: { status: 'open' } });

    // Active Deliverymen
    const activeRidersCount = await User.count({ where: { role: 'deliveryman', status: 'active' } });

    // Completed Orders count
    const completedOrdersCount = await Order.count({ where: { status: 'completed' } });

    // Completion Rate
    const completionRate = totalOrdersCount > 0 
      ? Math.round((completedOrdersCount / totalOrdersCount) * 100) 
      : 0;

    // Latest 5 orders
    const recentOrders = await Order.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        { model: Shop, as: 'shop', attributes: ['name'] },
        { model: User, as: 'deliveryman', attributes: ['nickname'] }
      ]
    });

    return res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalRevenue: parseFloat(totalRevenueResult.toFixed(2)),
          todayRevenue: parseFloat(todayRevenueResult.toFixed(2)),
          totalOrders: totalOrdersCount,
          todayOrders: todayOrdersCount,
          activeShops: activeShopsCount,
          activeRiders: activeRidersCount,
          completionRate
        },
        recentOrders
      }
    });
  } catch (error) {
    console.error('Dashboard KPIs error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};

exports.getChartsData = async (req, res) => {
  try {
    // 1. Last 7 Days Sales Trend
    const dailyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const start = new Date(date.setHours(0, 0, 0, 0));
      const end = new Date(date.setHours(23, 59, 59, 999));

      const label = `${date.getMonth() + 1}/${date.getDate()}`;

      const sales = await Order.sum('totalAmount', {
        where: {
          status: 'completed',
          updatedAt: { [Op.between]: [start, end] }
        }
      }) || 0;

      const count = await Order.count({
        where: {
          createdAt: { [Op.between]: [start, end] }
        }
      });

      dailyTrend.push({
        date: label,
        sales: parseFloat(sales.toFixed(2)),
        orders: count
      });
    }

    // 2. Order Status Distribution
    const statusCounts = await Order.findAll({
      attributes: ['status', [sequelize.fn('COUNT', sequelize.col('status')), 'count']],
      group: ['status']
    });

    const statusDistribution = {
      pending: 0,
      accepted: 0,
      delivering: 0,
      completed: 0,
      cancelled: 0
    };

    statusCounts.forEach(item => {
      const s = item.get('status');
      const count = parseInt(item.get('count'), 10);
      if (statusDistribution.hasOwnProperty(s)) {
        statusDistribution[s] = count;
      }
    });

    // 3. Shop Ranking (by Completed Sales Volume)
    const shopRankingRaw = await Order.findAll({
      where: { status: 'completed' },
      attributes: [
        'shopId',
        [sequelize.fn('SUM', sequelize.col('totalAmount')), 'totalSales'],
        [sequelize.fn('COUNT', sequelize.col('Order.id')), 'totalOrders']
      ],
      group: ['shopId'],
      order: [[sequelize.literal('totalSales'), 'DESC']],
      limit: 5,
      include: [{ model: Shop, as: 'shop', attributes: ['name', 'logo'] }]
    });

    const shopRanking = shopRankingRaw.map(item => ({
      shopId: item.shopId,
      name: item.shop ? item.shop.name : '未知店铺',
      logo: item.shop ? item.shop.logo : '',
      sales: parseFloat(parseFloat(item.getDataValue('totalSales')).toFixed(2)),
      orders: parseInt(item.getDataValue('totalOrders'), 10)
    }));

    return res.status(200).json({
      success: true,
      data: {
        dailyTrend,
        statusDistribution,
        shopRanking
      }
    });
  } catch (error) {
    console.error('Dashboard charts error:', error);
    return res.status(500).json({ success: false, message: '服务器内部错误' });
  }
};
