const express = require('express');
const router = express.Router();

const { authenticateToken } = require('../utils/jwt');

// Controllers
const authController = require('../controllers/authController');
const dashboardController = require('../controllers/dashboardController');
const orderController = require('../controllers/orderController');
const shopController = require('../controllers/shopController');
const userController = require('../controllers/userController');
const settingController = require('../controllers/settingController');

// 1. Auth Routes
router.post('/auth/login', authController.login);
router.get('/auth/me', authenticateToken, authController.getMe);

// 2. Dashboard Routes
router.get('/dashboard/stats', authenticateToken, dashboardController.getStats);
router.get('/dashboard/charts', authenticateToken, dashboardController.getChartsData);

// 3. Order Routes
router.get('/orders', authenticateToken, orderController.getOrders);
router.post('/orders', authenticateToken, orderController.createOrder);
router.put('/orders/:id/dispatch', authenticateToken, orderController.dispatchOrder);
router.put('/orders/:id/status', authenticateToken, orderController.updateStatus);
router.delete('/orders/:id', authenticateToken, orderController.deleteOrder);

// 4. Shop Routes
router.get('/shops', authenticateToken, shopController.getShops);
router.post('/shops', authenticateToken, shopController.createShop);
router.put('/shops/:id', authenticateToken, shopController.updateShop);
router.put('/shops/:id/toggle', authenticateToken, shopController.toggleStatus);
router.delete('/shops/:id', authenticateToken, shopController.deleteShop);

// 5. User Routes
router.get('/users', authenticateToken, userController.getUsers);
router.post('/users', authenticateToken, userController.createUser);
router.put('/users/:id', authenticateToken, userController.updateUser);
router.put('/users/:id/toggle', authenticateToken, userController.toggleStatus);
router.delete('/users/:id', authenticateToken, userController.deleteUser);

// 6. Settings & Logs Routes
router.get('/settings', authenticateToken, settingController.getSettings);
router.put('/settings', authenticateToken, settingController.updateSettings);
router.get('/logs', authenticateToken, settingController.getLogs);

module.exports = router;
