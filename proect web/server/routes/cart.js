const express = require('express');
const router = express.Router();
const { Cart, Product, ProductPhoto } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// Получить корзину пользователя
router.get('/', authMiddleware, async (req, res) => {
  try {
    const cartItems = await Cart.findAll({
      where: { user_id: req.user.user_id },
      include: [{
        model: Product,
        include: [{ model: ProductPhoto }]
      }]
    });

    res.json({ cart: cartItems });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения корзины' });
  }
});

// Добавить в корзину
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { product_id, quantity = 1, use_bonus = false } = req.body;

    // Проверка существующего элемента
    let cartItem = await Cart.findOne({
      where: { user_id: req.user.user_id, product_id }
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      cartItem.use_bonus = Boolean(use_bonus);
      await cartItem.save();
    } else {
      cartItem = await Cart.create({
        user_id: req.user.user_id,
        product_id,
        quantity,
        use_bonus: Boolean(use_bonus)
      });
    }

    res.status(201).json({ cartItem, message: 'Добавлено в корзину' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка добавления в корзину' });
  }
});

// Обновить количество
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { quantity, use_bonus } = req.body;
    
    const cartItem = await Cart.findOne({
      where: { cart_id: req.params.id, user_id: req.user.user_id }
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Элемент корзины не найден' });
    }

    cartItem.quantity = quantity;
    if (typeof use_bonus === 'boolean') {
      cartItem.use_bonus = use_bonus;
    }
    await cartItem.save();

    res.json({ cartItem });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления корзины' });
  }
});

// Удалить из корзины
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const cartItem = await Cart.findOne({
      where: { cart_id: req.params.id, user_id: req.user.user_id }
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Элемент корзины не найден' });
    }

    await cartItem.destroy();
    res.json({ message: 'Удалено из корзины' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления из корзины' });
  }
});

// Очистить корзину
router.delete('/clear', authMiddleware, async (req, res) => {
  try {
    await Cart.destroy({ where: { user_id: req.user.user_id } });
    res.json({ message: 'Корзина очищена' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка очистки корзины' });
  }
});

module.exports = router;
