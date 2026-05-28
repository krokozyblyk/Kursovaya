const express = require('express');
const router = express.Router();
const { Notification, User } = require('../models');
const { authMiddleware, requireRole } = require('../middleware/auth');

// Получить уведомления пользователя
router.get('/', authMiddleware, async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { user_id: req.user.user_id },
      order: [['created_at', 'DESC']]
    });
    res.json({ notifications });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения уведомлений' });
  }
});

// Отправить уведомление всем (товаровед/админ)
router.post('/send-all', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const { title, body, type } = req.body;
    
    if (!title || !body) {
      return res.status(400).json({ error: 'Заполните заголовок и текст' });
    }

    const users = await User.findAll({ where: { role: 'client' } });
    
    const notifications = users.map(user => ({
      user_id: user.user_id,
      type: type || 'promotion',
      title,
      body,
      is_read: false
    }));

    await Notification.bulkCreate(notifications);
    res.json({ message: `Уведомление отправлено ${users.length} пользователям`, count: users.length });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка отправки уведомления' });
  }
});

// Получить клиентов для выборочной рассылки
router.get('/recipients', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const users = await User.findAll({
      where: { role: 'client' },
      attributes: ['user_id', 'first_name', 'last_name', 'email'],
      order: [['last_name', 'ASC'], ['first_name', 'ASC']]
    });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения пользователей' });
  }
});

// Отправить уведомление конкретным пользователям
router.post('/send-targeted', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const { title, body, type, user_ids = [] } = req.body;
    const recipientIds = [...new Set((user_ids || []).map(id => parseInt(id, 10)).filter(Boolean))];

    if (!title || !body) {
      return res.status(400).json({ error: 'Заполните заголовок и текст' });
    }
    if (recipientIds.length === 0) {
      return res.status(400).json({ error: 'Выберите хотя бы одного получателя' });
    }

    const users = await User.findAll({
      where: { user_id: recipientIds, role: 'client' },
      attributes: ['user_id']
    });

    const notifications = users.map(user => ({
      user_id: user.user_id,
      type: type || 'promotion',
      title,
      body,
      is_read: false
    }));

    await Notification.bulkCreate(notifications);
    res.json({ message: `Уведомление отправлено ${users.length} пользователям`, count: users.length });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка отправки уведомления' });
  }
});

// Отметить как прочитанное
router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const notification = await Notification.findOne({
      where: { notification_id: req.params.id, user_id: req.user.user_id }
    });
    if (!notification) {
      return res.status(404).json({ error: 'Уведомление не найдено' });
    }
    notification.is_read = true;
    await notification.save();
    res.json({ message: 'Уведомление отмечено как прочитанное' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления уведомления' });
  }
});

module.exports = router;
