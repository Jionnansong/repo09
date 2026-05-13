const { sequelize } = require('../config/db');
const User = require('./User');
const Shop = require('./Shop');
const Order = require('./Order');
const SystemSetting = require('./SystemSetting');
const OperationLog = require('./OperationLog');

// Set up associations
Shop.hasMany(Order, { foreignKey: 'shopId', as: 'orders' });
Order.belongsTo(Shop, { foreignKey: 'shopId', as: 'shop' });

User.hasMany(Order, { foreignKey: 'deliverymanId', as: 'deliveries' });
Order.belongsTo(User, { foreignKey: 'deliverymanId', as: 'deliveryman' });

module.exports = {
  sequelize,
  User,
  Shop,
  Order,
  SystemSetting,
  OperationLog
};
