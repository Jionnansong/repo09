const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');

// Ensure database folder exists
const dbDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'delivery.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false // Toggle to console.log to debug SQL
});

module.exports = {
  sequelize,
  dbPath
};
