const express = require('express');
const router = express.Router();
const { Animal, AnimalPhoto, ZooPassport, Store, User, AnimalReservation } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const fs = require('fs');
const animalsUploadDir = path.join(__dirname, '..', 'uploads', 'animals');
if (!fs.existsSync(animalsUploadDir)) fs.mkdirSync(animalsUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, animalsUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const normalizeStatus = (status) => {
  if (!status) return 'available';
  const s = String(status).toLowerCase();
  if (s === 'продается') return 'available';
  if (s === 'зарезервирован') return 'reserved';
  if (s === 'продан') return 'sold';
  if (s === 'available' || s === 'reserved' || s === 'sold') return s;
  // legacy / unknown
  return status;
};

const withNormalizedStatus = (animalInstance) => {
  const json = animalInstance?.toJSON ? animalInstance.toJSON() : animalInstance;
  return { ...json, status: normalizeStatus(json?.status) };
};

// Получить всех животных
router.get('/', async (req, res) => {
  try {
    const showAll = req.query.all === 'true';
    const animals = await Animal.findAll({
      include: [
        { model: AnimalPhoto },
        { model: ZooPassport },
        { model: Store, attributes: ['name', 'address'] },
        { model: User, as: 'reservedByUser', attributes: ['user_id', 'first_name', 'last_name'] }
      ],
      order: [['animal_id', 'DESC']]
    });

    const normalized = animals.map(withNormalizedStatus);
    const result = showAll ? normalized : normalized.filter(a => a.status === 'available' || a.status === 'reserved');
    res.json({ animals: result });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения животных' });
  }
});

// История резервирований пользователя (должен быть ПЕРЕД /:id!)
router.get('/my/reservations', authMiddleware, async (req, res) => {
  try {
    const reservations = await AnimalReservation.findAll({
      where: { user_id: req.user.user_id },
      include: [{ model: Animal, include: [{ model: AnimalPhoto }, { model: Store, attributes: ['name', 'address'] }] }],
      order: [['reserved_at', 'DESC']]
    });
    res.json({ reservations });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения резервирований' });
  }
});

// Получить одно животное
router.get('/:id', async (req, res) => {
  try {
    const animal = await Animal.findByPk(req.params.id, {
      include: [
        { model: AnimalPhoto },
        { model: ZooPassport },
        { model: Store, attributes: ['name', 'address', 'rating'] },
        { model: User, as: 'reservedByUser', attributes: ['user_id', 'first_name', 'last_name'] }
      ]
    });

    if (!animal) {
      return res.status(404).json({ error: 'Животное не найдено' });
    }

    res.json({ animal: withNormalizedStatus(animal) });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения животного' });
  }
});

// Создать животное (для товароведа)
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const { passport_number, color, gender, birth_date, microchip_number, vet_clinic, vaccines, parasites_treatments, ...animalData } = req.body;

    const animal = await Animal.create(animalData);

    if (passport_number) {
      await ZooPassport.create({
        animal_id: animal.animal_id,
        passport_number,
        color,
        gender,
        birth_date,
        microchip_number,
        vet_clinic,
        vaccines,
        parasites_treatments
      });
    }

    res.status(201).json({ animal });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка создания животного' });
  }
});

// Обновить животное
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const animal = await Animal.findByPk(req.params.id);
    if (!animal) {
      return res.status(404).json({ error: 'Животное не найдено' });
    }

    const { passport_number, color, gender, birth_date, microchip_number, vet_clinic, vet_phone, vaccines, parasites_treatments, ...animalData } = req.body;

    await animal.update(animalData);

    if (passport_number) {
      const existingPassport = await ZooPassport.findOne({ where: { animal_id: animal.animal_id } });
      if (existingPassport) {
        await existingPassport.update({
          passport_number,
          color,
          gender,
          birth_date,
          microchip_number,
          vet_clinic,
          vet_phone,
          vaccines,
          parasites_treatments
        });
      } else {
        await ZooPassport.create({
          animal_id: animal.animal_id,
          passport_number,
          color,
          gender,
          birth_date,
          microchip_number,
          vet_clinic,
          vet_phone,
          vaccines,
          parasites_treatments
        });
      }
    }

    res.json({ animal });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления животного' });
  }
});

// Резервировать животное (клиент)
router.post('/:id/reserve', authMiddleware, async (req, res) => {
  try {
    const animal = await Animal.findByPk(req.params.id);
    if (!animal) {
      return res.status(404).json({ error: 'Животное не найдено' });
    }
    const currentStatus = normalizeStatus(animal.status);
    if (currentStatus !== 'available') {
      return res.status(400).json({ error: 'Животное нельзя зарезервировать' });
    }

    animal.status = 'reserved';
    animal.reserved_by = req.user.user_id;
    await animal.save();

    const [reservation] = await AnimalReservation.findOrCreate({
      where: { user_id: req.user.user_id, animal_id: animal.animal_id, status: 'active' },
      defaults: { 
        user_id: req.user.user_id, 
        animal_id: animal.animal_id, 
        status: 'active'
      }
    });

    res.json({ 
      animal: withNormalizedStatus(animal), 
      message: 'Вы можете приходить завтра для осмотра и забора питомца'
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка резервирования' });
  }
});

// Отменить резервирование животного
router.delete('/:id/reserve', authMiddleware, async (req, res) => {
  try {
    const animal = await Animal.findByPk(req.params.id);
    if (!animal) {
      return res.status(404).json({ error: 'Животное не найдено' });
    }
    const currentStatus = normalizeStatus(animal.status);
    if (currentStatus !== 'reserved') {
      return res.status(400).json({ error: 'Животное не зарезервировано' });
    }

    // Разрешаем отмену если:
    // 1. Это тот же пользователь (reserved_by совпадает)
    // 2. Или поле reserved_by не установлено (для совместимости со старыми данными)
    if (animal.reserved_by && animal.reserved_by !== req.user.user_id) {
      return res.status(403).json({ error: 'Вы не можете отменить чужое бронирование' });
    }

    animal.status = 'available';
    animal.reserved_by = null;
    await animal.save();

    const activeReservation = await AnimalReservation.findOne({
      where: { user_id: req.user.user_id, animal_id: animal.animal_id, status: 'active' }
    });
    if (activeReservation) {
      activeReservation.status = 'cancelled';
      await activeReservation.save();
    }

    res.json({ 
      animal: withNormalizedStatus(animal), 
      message: 'Резервирование отменено. Животное снова доступно для продажи.'
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка отмены резервирования' });
  }
});



// Удалить животное
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const animal = await Animal.findByPk(req.params.id);
    if (!animal) {
      return res.status(404).json({ error: 'Животное не найдено' });
    }

    await animal.destroy();
    res.json({ message: 'Животное удалено' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления животного' });
  }
});

// Загрузить фото животного
router.post('/:id/photos', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const animal = await Animal.findByPk(req.params.id);
    if (!animal) {
      return res.status(404).json({ error: 'Животное не найдено' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const photoUrl = `/uploads/animals/${req.file.filename}`;
    const photo = await AnimalPhoto.create({
      animal_id: animal.animal_id,
      photo_url: photoUrl
    });

    res.json({ photo, photo_url: photoUrl });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка загрузки фото' });
  }
});

// Удалить фото животного
router.delete('/:id/photos/:photoId', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const photo = await AnimalPhoto.findByPk(req.params.photoId);
    if (!photo) {
      return res.status(404).json({ error: 'Фото не найдено' });
    }

    await photo.destroy();
    res.json({ message: 'Фото удалено' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления фото' });
  }
});

module.exports = router;
