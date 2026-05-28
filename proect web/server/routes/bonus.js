const express = require('express');
const router = express.Router();
const { BonusTransaction, Order } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// Получить бонусные транзакции пользователя
router.get('/transactions', authMiddleware, async (req, res) => {
  try {
    const transactions = await BonusTransaction.findAll({
      where: { user_id: req.user.user_id },
      include: [{ model: Order, attributes: ['order_id', 'order_date', 'status'] }],
      order: [['created_at', 'DESC']]
    });

    res.json({ transactions });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения транзакций' });
  }
});

module.exports = router;
