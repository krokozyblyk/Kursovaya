const express = require('express');
const router = express.Router();
const { Category } = require('../models');

router.get('/', async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { parent_category_id: null }
    });
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения категорий' });
  }
});

module.exports = router;
