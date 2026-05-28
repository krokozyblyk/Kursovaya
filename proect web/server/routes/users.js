const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { User } = require('../models');
const { authMiddleware } = require('../middleware/auth');

// Настройка multer для загрузки аватаров
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads', 'avatars'));
  },
  filename: (req, file, cb) => {
    const uniqueName = `avatar_${req.user.user_id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 МБ
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только JPG и PNG'));
    }
  }
});

// Загрузка аватара
router.post('/avatar', authMiddleware, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    
    const user = await User.findByPk(req.user.user_id);
    user.avatar_url = avatarUrl;
    await user.save();

    res.json({ 
      avatar_url: avatarUrl,
      message: 'Аватар обновлён'
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка загрузки аватара' });
  }
});

// Обновление профиля (включая ФИО, город)
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.user_id);
    const { last_name, first_name, middle_name, city } = req.body;
    
    if (last_name) user.last_name = last_name;
    if (first_name) user.first_name = first_name;
    if (middle_name) user.middle_name = middle_name;
    if (city) user.city = city;
    
    await user.save();
    
    res.json({
      user: {
        user_id: user.user_id,
        last_name: user.last_name,
        first_name: user.first_name,
        email: user.email,
        city: user.city,
        role: user.role,
        bonus_balance: user.bonus_balance,
        avatar_url: user.avatar_url
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления профиля' });
  }
});

// Смена пароля
router.put('/change-password', authMiddleware, async (req, res) => {
  const bcrypt = require('bcrypt');
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findByPk(req.user.user_id);
    
    const isValid = await user.comparePassword(current_password);
    if (!isValid) {
      return res.status(400).json({ error: 'Неверный текущий пароль' });
    }
    
    if (new_password.length < 8) {
      return res.status(400).json({ error: 'Пароль минимум 8 символов' });
    }
    
    user.password_hash = await bcrypt.hash(new_password, 10);
    await user.save();
    
    res.json({ message: 'Пароль успешно изменён' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка смены пароля' });
  }
});

module.exports = router;
