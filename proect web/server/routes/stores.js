const express = require('express');
const router = express.Router();
const { Store } = require('../models');
const { authMiddleware, requireRole } = require('../middleware/auth');

// Получить все магазины
router.get('/', async (req, res) => {
  try {
    const stores = await Store.findAll({ order: [['rating', 'DESC']] });
    res.json({ stores });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения магазинов' });
  }
});

// Создать магазин (админ)
router.post('/', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const store = await Store.create(req.body);
    res.status(201).json({ store, message: 'Магазин создан' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка создания магазина' });
  }
});

// Обновить магазин (админ)
router.put('/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) return res.status(404).json({ error: 'Магазин не найден' });
    await store.update(req.body);
    res.json({ store, message: 'Магазин обновлён' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления магазина' });
  }
});

// Удалить магазин (админ)
router.delete('/:id', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) return res.status(404).json({ error: 'Магазин не найден' });
    await store.destroy();
    res.json({ message: 'Магазин удалён' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления магазина' });
  }
});

module.exports = router;
