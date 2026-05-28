const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { JWT_SECRET } = require('../middleware/auth');

// Регистрация
router.post('/register', async (req, res) => {
  try {
    const { last_name, first_name, middle_name, email, password, city } = req.body;

    // Валидация
    if (!email || !password || !first_name) {
      return res.status(400).json({ error: 'Заполните обязательные поля' });
    }

    // Проверка email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Введите корректный email' });
    }

    // Проверка пароля
    if (password.length < 8) {
      return res.status(400).json({ error: 'Пароль минимум 8 символов' });
    }

    // Проверка существующего пользователя
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }

    // Хеширование пароля
    const password_hash = await bcrypt.hash(password, 10);

    // Создание пользователя
    const user = await User.create({
      last_name,
      first_name,
      middle_name,
      email,
      password_hash,
      city: city || 'Москва',
      role: 'client',
      bonus_balance: 0
    });

    // Генерация токена
    const token = jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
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
    res.status(500).json({ error: 'Ошибка регистрации' });
  }
});

// Авторизация
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Поиск пользователя
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    // Проверка пароля
    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    // Генерация токена
    const token = jwt.sign(
      { user_id: user.user_id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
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
    res.status(500).json({ error: 'Ошибка авторизации' });
  }
});

// Получение профиля
router.get('/profile', async (req, res) => {
  try {
    const { authorization } = req.headers;
    if (!authorization) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }

    const token = authorization.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const user = await User.findByPk(decoded.user_id, {
      attributes: { exclude: ['password_hash'] }
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json({ user });
  } catch (error) {
    res.status(401).json({ error: 'Неверный токен' });
  }
});

// Обновление профиля
router.put('/profile', async (req, res) => {
  try {
    const { authorization } = req.headers;
    const token = authorization.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const user = await User.findByPk(decoded.user_id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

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
router.put('/change-password', async (req, res) => {
  try {
    const { authorization } = req.headers;
    const token = authorization.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const user = await User.findByPk(decoded.user_id);
    const { current_password, new_password } = req.body;

    // Проверка текущего пароля
    const isValid = await user.comparePassword(current_password);
    if (!isValid) {
      return res.status(400).json({ error: 'Неверный текущий пароль' });
    }

    // Проверка нового пароля
    if (new_password.length < 8) {
      return res.status(400).json({ error: 'Пароль минимум 8 символов' });
    }

    // Хеширование нового пароля
    user.password_hash = await bcrypt.hash(new_password, 10);
    await user.save();

    res.json({ message: 'Пароль успешно изменен' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка смены пароля' });
  }
});

module.exports = router;
