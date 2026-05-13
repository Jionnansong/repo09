const bcrypt = require('bcryptjs');
const { sequelize, User, Shop, Order, SystemSetting, OperationLog } = require('../models');

async function seedDatabase() {
  try {
    // Sync database schema
    await sequelize.sync({ force: true });
    console.log('Database synced successfully.');

    // 1. Seed Users
    const hashedPassword = bcrypt.hashSync('123456', 10);
    const users = await User.bulkCreate([
      {
        username: 'admin',
        password: hashedPassword,
        nickname: '超级管理员',
        role: 'admin',
        status: 'active',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&q=80'
      },
      {
        username: 'operator',
        password: hashedPassword,
        nickname: '调度专员',
        role: 'operator',
        status: 'active',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop&q=80'
      },
      {
        username: 'rider1',
        password: hashedPassword,
        nickname: '张小帅 (骑手)',
        role: 'deliveryman',
        status: 'active',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&q=80'
      },
      {
        username: 'rider2',
        password: hashedPassword,
        nickname: '李飞奔 (骑手)',
        role: 'deliveryman',
        status: 'active',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80'
      },
      {
        username: 'rider3',
        password: hashedPassword,
        nickname: '王极速 (骑手)',
        role: 'deliveryman',
        status: 'active',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&q=80'
      }
    ]);
    console.log('Users seeded.');

    // 2. Seed Shops
    const shops = await Shop.bulkCreate([
      {
        name: '麦当劳 (金沙江路店)',
        category: '西式快餐',
        address: '上海市普陀区金沙江路1000号',
        phone: '021-12345678',
        status: 'open',
        rating: 4.8,
        logo: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=100&h=100&fit=crop&q=80'
      },
      {
        name: '星巴克 (真北路店)',
        category: '咖啡甜品',
        address: '上海市普陀区真北路2000号',
        phone: '021-87654321',
        status: 'open',
        rating: 4.9,
        logo: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=100&h=100&fit=crop&q=80'
      },
      {
        name: '真功夫 (中环店)',
        category: '中式快餐',
        address: '上海市普陀区中环路3000号',
        phone: '021-55554444',
        status: 'open',
        rating: 4.5,
        logo: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=100&h=100&fit=crop&q=80'
      },
      {
        name: '一点点 (中山公园店)',
        category: '奶茶饮品',
        address: '上海市长宁区长宁路1111号',
        phone: '021-66667777',
        status: 'open',
        rating: 4.6,
        logo: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=100&h=100&fit=crop&q=80'
      },
      {
        name: '海底捞外送 (中山北路店)',
        category: '火锅特色',
        address: '上海市普陀区中山北路4444号',
        phone: '021-88889999',
        status: 'closed',
        rating: 4.7,
        logo: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100&h=100&fit=crop&q=80'
      }
    ]);
    console.log('Shops seeded.');

    // Helper to generate dynamic dates
    const getPastDateString = (daysAgo, hour = 12) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(hour, Math.floor(Math.random() * 60), 0);
      return d;
    };

    // 3. Seed Orders
    const shopIds = shops.map(s => s.id);
    const riderIds = users.filter(u => u.role === 'deliveryman').map(u => u.id);

    const ordersData = [
      // Completed orders (for historical stats)
      {
        orderNo: 'WM202605100001',
        shopId: shopIds[0],
        customerName: '李先生',
        customerPhone: '13812345678',
        deliveryAddress: '上海市普陀区曹杨路100号301室',
        totalAmount: 65.5,
        deliveryFee: 5.0,
        status: 'completed',
        deliverymanId: riderIds[0],
        createdAt: getPastDateString(3, 11),
        updatedAt: getPastDateString(3, 11)
      },
      {
        orderNo: 'WM202605100002',
        shopId: shopIds[1],
        customerName: '王女士',
        customerPhone: '13987654321',
        deliveryAddress: '上海市普陀区大渡河路50号',
        totalAmount: 38.0,
        deliveryFee: 4.0,
        status: 'completed',
        deliverymanId: riderIds[1],
        createdAt: getPastDateString(3, 15),
        updatedAt: getPastDateString(3, 15)
      },
      {
        orderNo: 'WM202605110001',
        shopId: shopIds[2],
        customerName: '赵先生',
        customerPhone: '13744445555',
        deliveryAddress: '上海市普陀区金沙江路200号',
        totalAmount: 42.0,
        deliveryFee: 5.0,
        status: 'completed',
        deliverymanId: riderIds[2],
        createdAt: getPastDateString(2, 12),
        updatedAt: getPastDateString(2, 12)
      },
      {
        orderNo: 'WM202605110002',
        shopId: shopIds[3],
        customerName: '孙小姐',
        customerPhone: '15066668888',
        deliveryAddress: '上海市长宁区定西路1000号7B',
        totalAmount: 22.0,
        deliveryFee: 3.5,
        status: 'completed',
        deliverymanId: riderIds[0],
        createdAt: getPastDateString(2, 18),
        updatedAt: getPastDateString(2, 18)
      },
      {
        orderNo: 'WM202605120001',
        shopId: shopIds[0],
        customerName: '林生',
        customerPhone: '18822223333',
        deliveryAddress: '上海市普陀区怒江路99号',
        totalAmount: 125.0,
        deliveryFee: 5.0,
        status: 'completed',
        deliverymanId: riderIds[1],
        createdAt: getPastDateString(1, 10),
        updatedAt: getPastDateString(1, 10)
      },
      {
        orderNo: 'WM202605120002',
        shopId: shopIds[1],
        customerName: '周女士',
        customerPhone: '18944442222',
        deliveryAddress: '上海市普陀区真光路500号',
        totalAmount: 84.0,
        deliveryFee: 4.0,
        status: 'completed',
        deliverymanId: riderIds[2],
        createdAt: getPastDateString(1, 14),
        updatedAt: getPastDateString(1, 14)
      },
      {
        orderNo: 'WM202605120003',
        shopId: shopIds[3],
        customerName: '吴先生',
        customerPhone: '13588889999',
        deliveryAddress: '上海市普陀区梅川路1200号',
        totalAmount: 18.5,
        deliveryFee: 3.5,
        status: 'completed',
        deliverymanId: riderIds[0],
        createdAt: getPastDateString(1, 19),
        updatedAt: getPastDateString(1, 19)
      },

      // Today's orders
      // Pending orders
      {
        orderNo: 'WM202605130001',
        shopId: shopIds[0],
        customerName: '刘先生',
        customerPhone: '13111112222',
        deliveryAddress: '上海市普陀区丹巴路28号',
        totalAmount: 55.0,
        deliveryFee: 5.0,
        status: 'pending',
        deliverymanId: null,
        createdAt: getPastDateString(0, 9),
        updatedAt: getPastDateString(0, 9)
      },
      {
        orderNo: 'WM202605130002',
        shopId: shopIds[3],
        customerName: '陈女士',
        customerPhone: '13222223333',
        deliveryAddress: '上海市普陀区云岭东路500号2号楼',
        totalAmount: 36.5,
        deliveryFee: 3.5,
        status: 'pending',
        deliverymanId: null,
        createdAt: getPastDateString(0, 9.5),
        updatedAt: getPastDateString(0, 9.5)
      },
      // Accepted orders
      {
        orderNo: 'WM202605130003',
        shopId: shopIds[1],
        customerName: '郭先生',
        customerPhone: '13333334444',
        deliveryAddress: '上海市普陀区光复西路2000号',
        totalAmount: 48.0,
        deliveryFee: 4.0,
        status: 'accepted',
        deliverymanId: riderIds[0],
        createdAt: getPastDateString(0, 10),
        updatedAt: getPastDateString(0, 10)
      },
      // Delivering orders
      {
        orderNo: 'WM202605130004',
        shopId: shopIds[2],
        customerName: '唐女士',
        customerPhone: '13444445555',
        deliveryAddress: '上海市普陀区祁连山路800号',
        totalAmount: 76.0,
        deliveryFee: 5.0,
        status: 'delivering',
        deliverymanId: riderIds[1],
        createdAt: getPastDateString(0, 8.5),
        updatedAt: getPastDateString(0, 8.8)
      },
      // Completed today
      {
        orderNo: 'WM202605130005',
        shopId: shopIds[0],
        customerName: '马先生',
        customerPhone: '13555556666',
        deliveryAddress: '上海市长宁区天山路200号',
        totalAmount: 92.0,
        deliveryFee: 5.0,
        status: 'completed',
        deliverymanId: riderIds[2],
        createdAt: getPastDateString(0, 8),
        updatedAt: getPastDateString(0, 8.5)
      },
      // Cancelled
      {
        orderNo: 'WM202605130006',
        shopId: shopIds[1],
        customerName: '徐先生',
        customerPhone: '13666667777',
        deliveryAddress: '上海市普陀区同普路100号',
        totalAmount: 42.0,
        deliveryFee: 4.0,
        status: 'cancelled',
        deliverymanId: null,
        createdAt: getPastDateString(0, 7.5),
        updatedAt: getPastDateString(0, 7.8)
      }
    ];

    await Order.bulkCreate(ordersData);
    console.log('Orders seeded.');

    // 4. Seed Settings
    await SystemSetting.bulkCreate([
      { key: 'delivery_fee', value: '5.0' },
      { key: 'delivery_radius', value: '4.5' },
      { key: 'auto_dispatch', value: 'false' },
      { key: 'service_phone', value: '400-820-8209' },
      { key: 'notice', value: '系统升级已完成，当前配送高峰时段，请各位骑手注意交通安全，保质保量服务好每一单！' }
    ]);
    console.log('System settings seeded.');

    // 5. Seed Operation Logs
    await OperationLog.bulkCreate([
      { username: 'admin', role: 'admin', action: '系统数据库初始化完成', ip: '127.0.0.1' },
      { username: 'admin', role: 'admin', action: '更新了全局配送费为 5.0 元', ip: '127.0.0.1' },
      { username: 'operator', role: 'operator', action: '登录系统管理后台', ip: '192.168.1.100' },
      { username: 'operator', role: 'operator', action: '调度分配了订单 WM202605130003 给骑手 张小帅', ip: '192.168.1.100' }
    ]);
    console.log('Operation logs seeded.');

    console.log('DATABASE SEEDING COMPLETED SUCCESSFULLY!');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Export seeder
module.exports = { seedDatabase };
