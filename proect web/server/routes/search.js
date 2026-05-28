const express = require('express');
const router = express.Router();
const { Product, Animal, Category } = require('../models');
const { Op } = require('sequelize');

// Поиск с автодополнением
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const normalizedQuery = String(q || '').trim().toLowerCase();
    const queryWords = normalizedQuery.split(/\s+/).filter(Boolean);
    
    if (normalizedQuery.length < 2) {
      return res.json({ products: [], animals: [], categories: [] });
    }

    const buildWordConditions = (fieldName) => queryWords.map(word => ({
      [fieldName]: { [Op.iLike]: `%${word}%` }
    }));

    const [products, animals, categories] = await Promise.all([
      Product.findAll({
        where: {
          [Op.and]: buildWordConditions('name'),
          status: 'active'
        },
        limit: 5,
        include: [{ model: Category }]
      }),
      Animal.findAll({
        where: {
          [Op.or]: [
            { [Op.and]: buildWordConditions('name') },
            { [Op.and]: buildWordConditions('breed') }
          ],
          status: { [Op.in]: ['available', 'продается'] }
        },
        limit: 3
      }),
      Category.findAll({
        where: {
          [Op.and]: buildWordConditions('name')
        },
        limit: 3
      })
    ]);

    res.json({ products, animals, categories });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка поиска' });
  }
});

module.exports = router;
