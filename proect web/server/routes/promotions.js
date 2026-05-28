const express = require('express');
const router = express.Router();
const { Promotion, Product, Category } = require('../models');
const { authMiddleware, requireRole } = require('../middleware/auth');

// Получить все акции (доступно всем)
router.get('/', async (req, res) => {
  try {
    const promotions = await Promotion.findAll({
      include: [
        { model: Product },
        { model: Category }
      ],
      order: [['promotion_id', 'DESC']]
    });

    res.json({ promotions });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения акций' });
  }
});

// Получить активные акции
router.get('/active', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const promotions = await Promotion.findAll({
      where: {
        start_date: { [require('sequelize').Op.lte]: today },
        end_date: { [require('sequelize').Op.gte]: today }
      },
      include: [{ model: Category }],
      order: [['discount_percent', 'DESC']]
    });

    res.json({ promotions });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения активных акций' });
  }
});

// Создать акцию (товаровед/админ)
router.post('/', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const { category_id, product_id, name, discount_percent, start_date, end_date } = req.body;

    // Валидация
    if (!name || !discount_percent || !start_date || !end_date) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }

    if (discount_percent < 5 || discount_percent > 70) {
      return res.status(400).json({ error: 'Скидка должна быть от 5% до 70%' });
    }

    if (new Date(end_date) <= new Date(start_date)) {
      return res.status(400).json({ error: 'Дата окончания должна быть позже даты начала' });
    }

    const promotion = await Promotion.create({
      category_id,
      product_id,
      name,
      discount_percent: parseInt(discount_percent),
      start_date,
      end_date
    });

    res.status(201).json({ promotion, message: 'Акция создана' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка создания акции' });
  }
});

// Обновить акцию (товаровед/админ)
router.put('/:id', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: 'Акция не найдена' });
    }

    const { name, discount_percent, start_date, end_date } = req.body;

    if (discount_percent && (discount_percent < 5 || discount_percent > 70)) {
      return res.status(400).json({ error: 'Скидка должна быть от 5% до 70%' });
    }

    if (start_date && end_date && new Date(end_date) <= new Date(start_date)) {
      return res.status(400).json({ error: 'Дата окончания должна быть позже даты начала' });
    }

    await promotion.update({
      name: name || promotion.name,
      discount_percent: discount_percent ? parseInt(discount_percent) : promotion.discount_percent,
      start_date: start_date || promotion.start_date,
      end_date: end_date || promotion.end_date
    });

    res.json({ promotion, message: 'Акция обновлена' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления акции' });
  }
});

// Удалить акцию (товаровед/админ)
router.delete('/:id', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const promotion = await Promotion.findByPk(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: 'Акция не найдена' });
    }

    await promotion.destroy();
    res.json({ message: 'Акция удалена' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления акции' });
  }
});

module.exports = router;
