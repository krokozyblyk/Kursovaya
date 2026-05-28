const express = require('express');
const router = express.Router();
const { Order, OrderItem, Product, Store, User, BonusTransaction, sequelize, Cart } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// Получить заказы (все для админа, свои для остальных)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { user_id: req.user.user_id };
    const orders = await Order.findAll({
      where,
      include: [
        { model: Store, attributes: ['name', 'address'] },
        { model: OrderItem, include: [{ model: Product }] },
        { model: User, attributes: ['first_name', 'last_name', 'email'] }
      ],
      order: [['order_date', 'DESC']]
    });

    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения заказов' });
  }
});

// Создать заказ
router.post('/create', authMiddleware, async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { store_id, delivery_date, delivery_time, payment_method, bonus_used, items } = req.body;
    console.log('📦 Создание заказа:', JSON.stringify({ store_id, delivery_date, delivery_time, payment_method, bonus_used, itemsCount: items?.length, userId: req.user.user_id }));

    if (!items || items.length === 0) {
      await t.rollback();
      return res.status(400).json({ error: 'Корзина пуста' });
    }

    // Расчет суммы
    let totalAmount = 0;
    let totalWithoutDiscount = 0;
    let bonusSpentOnItems = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.product_id, { transaction: t });
      if (!product || product.status !== 'active') {
        await t.rollback();
        return res.status(400).json({ error: 'Товар недоступен для заказа' });
      }
      const rubPrice = Number(product.sale_price || 0);
      const quantity = Number(item.quantity || 1);
      const currentStock = Number(product.stock_quantity || 0);
      if (quantity > currentStock) {
        await t.rollback();
        return res.status(400).json({ error: `Недостаточно остатка для товара: ${product.name}` });
      }
      const useBonus = Boolean(item.use_bonus && product.bonus_eligible && product.bonus_price);
      const bonusUnitPrice = Number(product.bonus_price || 0);
      const itemTotalRub = rubPrice * quantity;

      totalWithoutDiscount += itemTotalRub;
      if (useBonus) {
        bonusSpentOnItems += bonusUnitPrice * quantity;
      } else {
        totalAmount += itemTotalRub;
      }

      orderItems.push({
        product_id: product.product_id,
        quantity,
        price_at_time: rubPrice,
        use_bonus: useBonus,
        bonus_price_at_time: useBonus ? bonusUnitPrice : 0
      });
    }

    // Применение бонусов
    const user = await User.findByPk(req.user.user_id, { transaction: t });
    const availableBonus = Number(user.bonus_balance || 0);
    const bonusToUseForCashPart = Math.min(Number(bonus_used || 0), availableBonus);
    const totalBonusSpent = bonusSpentOnItems + bonusToUseForCashPart;

    if (totalBonusSpent > availableBonus) {
      await t.rollback();
      return res.status(400).json({ error: 'Недостаточно бонусов для оплаты выбранных позиций' });
    }

    if (bonusToUseForCashPart > 0) {
      totalAmount -= bonusToUseForCashPart;

      await BonusTransaction.create({
        user_id: req.user.user_id,
        order_id: null,
        amount: -bonusToUseForCashPart,
        description: 'Использование бонусов при оформлении заказа'
      }, { transaction: t });
    }

    if (bonusSpentOnItems > 0) {
      await BonusTransaction.create({
        user_id: req.user.user_id,
        order_id: null,
        amount: -bonusSpentOnItems,
        description: 'Оплата товаров бонусами'
      }, { transaction: t });
    }

    // Списание бонусов через SQL вместо decrement
    if (totalBonusSpent > 0) {
      await User.update(
        { bonus_balance: sequelize.literal('bonus_balance - ' + totalBonusSpent) },
        { where: { user_id: req.user.user_id }, transaction: t }
      );
    }

    // Начисление бонусов (50 баллов за 2000 руб)
    const bonusEarned = Math.floor(totalAmount / 2000) * 50;

    // Создание заказа
    const order = await Order.create({
      user_id: req.user.user_id,
      store_id,
      status: 'оформлен',
      total_amount: totalAmount,
      total_without_discount: totalWithoutDiscount,
      bonus_used: totalBonusSpent,
      bonus_earned: bonusEarned,
      delivery_date,
      delivery_time,
      payment_method,
      customer_name: `${user.last_name} ${user.first_name}`,
      customer_email: user.email
    }, { transaction: t });

    // Создание элементов заказа и уменьшение остатков
    for (const item of orderItems) {
      await OrderItem.create({
        order_id: order.order_id,
        ...item
      }, { transaction: t });

      // Уменьшение остатков через SQL вместо decrement
      await Product.update(
        { stock_quantity: sequelize.literal('stock_quantity - ' + item.quantity) },
        { where: { product_id: item.product_id }, transaction: t }
      );
    }

    // Начисление бонусов за заказ
    await BonusTransaction.create({
      user_id: req.user.user_id,
      order_id: order.order_id,
      amount: bonusEarned,
      description: 'Начисление бонусов за заказ'
    }, { transaction: t });

    // Начисление бонусов через SQL вместо increment
    if (bonusEarned > 0) {
      await User.update(
        { bonus_balance: sequelize.literal('bonus_balance + ' + bonusEarned) },
        { where: { user_id: req.user.user_id }, transaction: t }
      );
    }

    // Очистка корзины
    await Cart.destroy({
      where: { user_id: req.user.user_id },
      transaction: t
    });

    await t.commit();

    // Получаем обновлённый заказ для ответа
    const freshOrder = await Order.findByPk(order.order_id, {
      include: [
        { model: Store, attributes: ['name', 'address'] },
        { model: OrderItem, include: [{ model: Product }] }
      ]
    });

    res.status(201).json({
      order: freshOrder,
      message: 'Заказ успешно оформлен',
      bonus_earned: bonusEarned
    });
  } catch (error) {
    await t.rollback();
    console.error('❌ Ошибка создания заказа:', error.message, error.stack);
    res.status(500).json({ error: 'Ошибка создания заказа', details: error.message });
  }
});

// Обновить статус заказа (для админа/товароведа)
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    if (order.status === 'выдан') {
      return res.status(400).json({ error: 'Невозможно изменить статус выполненного заказа' });
    }

    order.status = status;
    await order.save();

    res.json({ order, message: 'Статус заказа обновлен' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления статуса заказа' });
  }
});

module.exports = router;
