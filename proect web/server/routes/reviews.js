const express = require('express');
const router = express.Router();
const { Review, User, Product, Animal, Service } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// Получить все отзывы
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      include: [
        { model: User, attributes: ['first_name', 'last_name'] },
        { model: Product, attributes: ['name'] }
      ],
      order: [['created_at', 'DESC']],
      limit: 50
    });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения отзывов' });
  }
});

// Получить отзывы о животных
router.get('/animals', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { animal_id: { [require('sequelize').Op.ne]: null } },
      include: [
        { model: User, attributes: ['first_name', 'last_name'] },
        { model: Animal, attributes: ['name', 'breed'] }
      ],
      order: [['created_at', 'DESC']],
      limit: 50
    });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения отзывов о животных' });
  }
});

// Получить отзывы об услугах
router.get('/services', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { service_id: { [require('sequelize').Op.ne]: null } },
      include: [
        { model: User, attributes: ['first_name', 'last_name'] },
        { model: Service, attributes: ['name'] }
      ],
      order: [['created_at', 'DESC']],
      limit: 50
    });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения отзывов об услугах' });
  }
});

// Получить отзывы для товара
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { product_id: req.params.productId },
      include: [{ model: User, attributes: ['first_name', 'last_name'] }],
      order: [['created_at', 'DESC']]
    });

    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения отзывов' });
  }
});

// Создать отзыв
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { product_id, rating, text } = req.body;

    const review = await Review.create({
      user_id: req.user.user_id,
      product_id,
      rating,
      text
    });

    // Пересчет среднего рейтинга товара
    const allReviews = await Review.findAll({ where: { product_id } });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Product.update(
      { rating: Math.round(avgRating * 10) / 10 },
      { where: { product_id } }
    );

    res.status(201).json({ review, message: 'Отзыв добавлен' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка создания отзыва' });
  }
});

module.exports = router;
