const express = require('express');
const router = express.Router();
const { Favorite, Product, ProductPhoto } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// Получить избранное
router.get('/', authMiddleware, async (req, res) => {
  try {
    const favorites = await Favorite.findAll({
      where: { user_id: req.user.user_id },
      include: [{
        model: Product,
        include: [{ model: ProductPhoto }]
      }],
      order: [['added_at', 'DESC']]
    });

    res.json({ favorites });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения избранного' });
  }
});

// Добавить в избранное
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { product_id } = req.body;

    const existing = await Favorite.findOne({
      where: { user_id: req.user.user_id, product_id }
    });

    if (existing) {
      return res.json({ message: 'Уже в избранном' });
    }

    const favorite = await Favorite.create({
      user_id: req.user.user_id,
      product_id
    });

    res.status(201).json({ favorite, message: 'Добавлено в избранное' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка добавления в избранное' });
  }
});

// Удалить из избранного
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      where: { favorite_id: req.params.id, user_id: req.user.user_id }
    });

    if (!favorite) {
      return res.status(404).json({ error: 'Не найдено в избранном' });
    }

    await favorite.destroy();
    res.json({ message: 'Удалено из избранного' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления из избранного' });
  }
});

module.exports = router;
