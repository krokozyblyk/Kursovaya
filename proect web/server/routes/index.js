const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const productRoutes = require('./products');
const animalRoutes = require('./animals');
const categoryRoutes = require('./categories');
const storeRoutes = require('./stores');
const cartRoutes = require('./cart');
const orderRoutes = require('./orders');
const favoriteRoutes = require('./favorites');
const promotionRoutes = require('./promotions');
const userRoutes = require('./users');
const serviceRoutes = require('./services');
const reviewRoutes = require('./reviews');
const notificationRoutes = require('./notifications');
const bonusRoutes = require('./bonus');
const searchRoutes = require('./search');
const receiptRoutes = require('./receipt');
const reportRoutes = require('./reports');
const serviceBookingRoutes = require('./serviceBookings');

// Mount routes
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/animals', animalRoutes);
router.use('/categories', categoryRoutes);
router.use('/stores', storeRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/promotions', promotionRoutes);
router.use('/users', userRoutes);
router.use('/services', serviceRoutes);
router.use('/reviews', reviewRoutes);
router.use('/notifications', notificationRoutes);
router.use('/bonus', bonusRoutes);
router.use('/search', searchRoutes);
router.use('/receipt', receiptRoutes);
router.use('/reports', reportRoutes);
router.use('/service-bookings', serviceBookingRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

module.exports = router;
