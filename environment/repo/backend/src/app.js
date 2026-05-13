const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const { sequelize, User } = require('./models');
const { seedDatabase } = require('./seeders/initDb');
const apiRouter = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 8209;

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static assets (built Vue3 files)
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));

// API Routes
app.use('/api', apiRouter);

// Serve index.html for any client-side routing fallback (Vue History Mode)
app.get('*', (req, res, next) => {
  // If request is for an API endpoint, do not serve index.html (return 404)
  if (req.url.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API 接口不存在' });
  }
  res.sendFile(path.join(publicPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('Static files not built yet. Frontend build required.');
    }
  });
});

// Sync database and start server
async function startServer() {
  try {
    // Authenticate database connection
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Check if seeding is required (if no users exist in the DB)
    // Synchronize structure first (alter: true is safe)
    await sequelize.sync();
    
    const userCount = await User.count();
    if (userCount === 0) {
      console.log('No user records found. Executing default seeders...');
      await seedDatabase();
    } else {
      console.log('Database already initialized. Skipping seeders.');
    }

    // Start listening
    app.listen(PORT, () => {
      console.log(`========================================`);
      console.log(`🚀 Takeout Delivery Server is running!`);
      console.log(`🔗 Local Address: http://localhost:${PORT}`);
      console.log(`========================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
