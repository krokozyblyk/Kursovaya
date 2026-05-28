const express = require('express');
const router = express.Router();
const { Service, WeeklyService, User } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const fs = require('fs');
const servicesUploadDir = path.join(__dirname, '..', 'uploads', 'services');
if (!fs.existsSync(servicesUploadDir)) fs.mkdirSync(servicesUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, servicesUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Получить все услуги
router.get('/', async (req, res) => {
  try {
    const services = await Service.findAll({ order: [['service_id', 'ASC']] });
    res.json({ services });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения услуг' });
  }
});

// Получить услуги недели (ДО /:id чтобы не конфликтовало)
router.get('/weekly', async (req, res) => {
  try {
    const weeklyServices = await WeeklyService.findAll({
      include: [{ model: Service }],
      limit: 4,
      order: [['weekly_service_id', 'ASC']]
    });

    const services = weeklyServices.map(ws => ws.Service);
    res.json({ services });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения услуг недели' });
  }
});

// Обновить услуги недели (товаровед/админ)
router.post('/weekly', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const { service_ids = [] } = req.body;
    const uniqueIds = [...new Set((service_ids || []).map(id => parseInt(id, 10)).filter(Boolean))].slice(0, 4);

    await WeeklyService.destroy({ where: {} });

    if (uniqueIds.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      await WeeklyService.bulkCreate(uniqueIds.map(service_id => ({
        service_id,
        week_start_date: today
      })));
    }

    res.json({ message: 'Услуги недели обновлены', count: uniqueIds.length });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления услуг недели' });
  }
});

// Получить одну услугу
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }
    res.json({ service });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения услуги' });
  }
});

// Забронировать услугу
router.post('/book', authMiddleware, async (req, res) => {
  try {
    const { service_id, store_id, date, time, phone, notes } = req.body;

    if (!service_id || !store_id || !date || !time || !phone) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }

    const service = await Service.findByPk(service_id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }

    // Здесь можно создать запись в БД о бронировании
    // Пока просто возвращаем успех
    res.json({ 
      message: 'Услуга забронирована',
      booking: {
        service: service.name,
        store_id,
        date,
        time,
        phone,
        notes,
        price: service.price
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка бронирования услуги' });
  }
});

// Создать услугу (товаровед/админ)
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const { name, description, price } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Заполните название и цену' });
    }

    const service = await Service.create({
      name,
      description,
      price,
      user_id: req.user.user_id
    });

    res.status(201).json({ service, message: 'Услуга создана' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка создания услуги' });
  }
});

// Обновить услугу (товаровед/админ)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }

    const { name, description, price } = req.body;

    await service.update({
      name: name || service.name,
      description: description || service.description,
      price: price || service.price
    });

    res.json({ service, message: 'Услуга обновлена' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления услуги' });
  }
});

// Удалить услугу (товаровед/админ)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }

    await service.destroy();
    res.json({ message: 'Услуга удалена' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления услуги' });
  }
});

// Загрузить фото услуги
router.post('/:id/photo', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const photoUrl = `/uploads/services/${req.file.filename}`;
    await service.update({ photo_url: photoUrl });

    res.json({ photo_url: photoUrl });
  } catch (error) {
    console.error('❌ Ошибка загрузки фото услуги:', error.message, error.stack);
    res.status(500).json({ error: 'Ошибка загрузки фото', details: error.message });
  }
});

module.exports = router;
