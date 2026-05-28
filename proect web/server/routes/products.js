const express = require('express');
const router = express.Router();
const { Product, ProductPhoto, Category, Promotion, Review, WeeklyProduct } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');

const fs = require('fs');
const productsUploadDir = path.join(__dirname, '..', 'uploads', 'products');
if (!fs.existsSync(productsUploadDir)) fs.mkdirSync(productsUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, productsUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Получить все товары с фильтрацией
router.get('/', async (req, res) => {
  try {
    const { category_id, min_price, max_price, search, skip_expired, bonus_only } = req.query;

    const where = { status: 'active' };

    // Фильтр по категории
    if (category_id) {
      where.category_id = category_id;
    }

    // Фильтр по цене
    if (min_price || max_price) {
      where.sale_price = {};
      if (min_price) where.sale_price[Op.gte] = min_price;
      if (max_price) where.sale_price[Op.lte] = max_price;
    }

    // Поиск
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    // Пропуск просроченных
    if (skip_expired === 'true') {
      const today = new Date().toISOString().split('T')[0];
      where[Op.or] = [
        { expiration_date: null },
        { expiration_date: { [Op.gte]: today } }
      ];
    }

    // Только за бонусы
    if (bonus_only === 'true') {
      where.bonus_eligible = true;
    }

    const products = await Product.findAll({
      where,
      include: [
        { model: ProductPhoto, order: [['sort_order', 'ASC']] },
        { model: Category },
        { model: Promotion }
      ],
      order: [['product_id', 'DESC']]
    });

    const today = new Date().toISOString().split('T')[0];
    const activePromotions = await Promotion.findAll({
      where: {
        start_date: { [Op.lte]: today },
        end_date: { [Op.gte]: today }
      }
    });

    // Добавить информацию о скидках
    const productsWithDiscount = products.map(product => {
      const data = product.toJSON();

      const directPromo = activePromotions.filter(p => p.product_id && p.product_id === data.product_id);
      const categoryPromo = activePromotions.filter(p => p.category_id && p.category_id === data.category_id);
      const bestPromotion = [...directPromo, ...categoryPromo].sort((a, b) => (b.discount_percent || 0) - (a.discount_percent || 0))[0];

      if (bestPromotion) {
        data.discount_price = Math.round(data.sale_price * (1 - bestPromotion.discount_percent / 100));
        data.discount_percent = bestPromotion.discount_percent;
        data.promotionName = bestPromotion.name;
      }

      delete data.Promotions;
      return data;
    });

    res.json({ products: productsWithDiscount });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения товаров' });
  }
});

// Получить товары с количеством покупок (для товароведа)
router.get('/with-sales', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const { search, sort } = req.query

    const products = await Product.findAll({
      where: { status: 'active' },
      include: [
        { model: ProductPhoto, order: [['sort_order', 'ASC']] },
        { model: Category }
      ],
      order: [['product_id', 'DESC']]
    })

    const OrderItem = require('../models').OrderItem
    
    const productsWithSales = await Promise.all(products.map(async (product) => {
      const orderItems = await OrderItem.findAll({
        where: { product_id: product.product_id }
      })
      const salesCount = orderItems.reduce((sum, item) => sum + (item.quantity || 0), 0)
      return { ...product.toJSON(), sales_count: salesCount }
    }))

    let filtered = productsWithSales
    
    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(p => p.name?.toLowerCase().includes(searchLower))
    }

    if (sort === 'sales') {
      filtered.sort((a, b) => (b.sales_count || 0) - (a.sales_count || 0))
    }

    res.json({ products: filtered });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения товаров' });
  }
});

// Получить товар недели
router.get('/weekly', async (req, res) => {
  try {
    const weeklyProducts = await WeeklyProduct.findAll({
      include: [{
        model: Product,
        where: { status: 'active' },
        include: [{ model: ProductPhoto, order: [['sort_order', 'ASC']] }]
      }],
      limit: 6,
      order: [['weekly_id', 'ASC']]
    });

    const products = weeklyProducts.map(wp => wp.Product).filter(p => p);
    res.json({ products });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения товаров недели' });
  }
});

// Обновить товары недели (товаровед/админ)
router.post('/weekly', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const { product_ids = [] } = req.body;
    const uniqueIds = [...new Set((product_ids || []).map(id => parseInt(id, 10)).filter(Boolean))].slice(0, 6);

    await WeeklyProduct.destroy({ where: {} });

    if (uniqueIds.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      await WeeklyProduct.bulkCreate(uniqueIds.map(product_id => ({
        product_id,
        week_start_date: today
      })));
    }

    res.json({ message: 'Товары недели обновлены', count: uniqueIds.length });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления товаров недели' });
  }
});

// Получить один товар
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: ProductPhoto, order: [['sort_order', 'ASC']] },
        { model: Category },
        { model: Review, include: [{ model: require('../models').User, attributes: ['first_name', 'last_name'] }] }
      ]
    });

    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json({ product });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения товара' });
  }
});

// Создать товар (для товароведа)
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка создания товара' });
  }
});

// Загрузить фото товара
router.post('/:id/photos', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const photoUrl = `/uploads/products/${req.file.filename}`;
    const photoCount = await ProductPhoto.count({ where: { product_id: product.product_id } });
    
    const photo = await ProductPhoto.create({
      product_id: product.product_id,
      photo_url: photoUrl,
      sort_order: photoCount + 1
    });

    res.json({ photo, photo_url: photoUrl });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка загрузки фото' });
  }
});

// Удалить фото товара
router.delete('/:id/photos/:photoId', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const photo = await ProductPhoto.findByPk(req.params.photoId);
    if (!photo) {
      return res.status(404).json({ error: 'Фото не найдено' });
    }

    await photo.destroy();
    res.json({ message: 'Фото удалено' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления фото' });
  }
});

// Обновить товар
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    await product.update(req.body);
    res.json({ product });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления товара' });
  }
});

// Удалить товар
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser') {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    // Мягкое удаление
    product.status = 'deleted';
    await product.save();

    res.json({ message: 'Товар удален' });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка удаления товара' });
  }
});

module.exports = router;
