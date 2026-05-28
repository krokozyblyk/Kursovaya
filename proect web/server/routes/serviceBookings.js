const express = require('express');
const router = express.Router();
const { ServiceBooking, Service, Store, User } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { Op } = require('sequelize');

// Получить все бронирования услуг
router.get('/', authMiddleware, async (req, res) => {
  try {
    const where = req.user.role === 'admin' || req.user.role === 'merchandiser'
      ? {}
      : { user_id: req.user.user_id };

    const bookings = await ServiceBooking.findAll({
      where,
      include: [
        { model: Service },
        { model: Store },
        { model: User, attributes: ['first_name', 'last_name', 'email'] }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения бронирований' });
  }
});

// Получить занятые слоты для услуги
router.get('/booked-slots', async (req, res) => {
  try {
    const { service_id, store_id, date } = req.query;
    
    if (!service_id || !store_id || !date) {
      return res.status(400).json({ error: 'Укажите service_id, store_id и date' });
    }

    const bookings = await ServiceBooking.findAll({
      where: {
        service_id,
        store_id,
        booking_date: date,
        status: { [Op.ne]: 'cancelled' }
      },
      attributes: ['time_slot']
    });

    const bookedSlots = bookings.map(b => b.time_slot);
    res.json({ bookedSlots });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения занятых слотов' });
  }
});

// Забронировать услугу
router.post('/book', authMiddleware, async (req, res) => {
  try {
    const { service_id, store_id, booking_date, time_slot, phone, notes } = req.body;

    if (!service_id || !store_id || !booking_date || !time_slot || !phone) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' });
    }

    // Проверка занятости слота
    const existing = await ServiceBooking.findOne({
      where: {
        service_id,
        store_id,
        booking_date,
        time_slot,
        status: { [Op.ne]: 'cancelled' }
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Этот слот времени уже занят' });
    }

    // Проверка что дата не в прошлом
    const today = new Date().toISOString().split('T')[0];
    if (booking_date < today) {
      return res.status(400).json({ error: 'Нельзя забронировать на прошедшую дату' });
    }

    const service = await Service.findByPk(service_id);
    if (!service) {
      return res.status(404).json({ error: 'Услуга не найдена' });
    }

    const booking = await ServiceBooking.create({
      user_id: req.user.user_id,
      service_id,
      store_id,
      booking_date,
      time_slot,
      phone,
      notes: notes || '',
      status: 'confirmed'
    });

    res.status(201).json({ 
      booking,
      message: 'Услуга успешно забронирована',
      service: { name: service.name, price: service.price }
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка бронирования услуги' });
  }
});

// Отменить бронирование
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const booking = await ServiceBooking.findOne({
      where: { booking_id: req.params.id, user_id: req.user.user_id }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Бронирование не найдено' });
    }

    booking.status = 'cancelled';
    await booking.save();
    res.json({ message: 'Бронирование отменено', booking });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка отмены бронирования' });
  }
});

module.exports = router;
