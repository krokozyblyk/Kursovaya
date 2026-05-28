const express = require('express');
const router = express.Router();
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const { Product, Order, OrderItem, Category, Store, BonusTransaction } = require('../models');
const { authMiddleware, requireRole } = require('../middleware/auth');
const { Op } = require('sequelize');

const FONT_REGULAR_CANDIDATES = [
  'C:/Windows/Fonts/arial.ttf',
  'C:/Windows/Fonts/segoeui.ttf'
];

const FONT_BOLD_CANDIDATES = [
  'C:/Windows/Fonts/arialbd.ttf',
  'C:/Windows/Fonts/segoeuib.ttf'
];

const pickExistingFont = (candidates) => candidates.find((fontPath) => fs.existsSync(fontPath));

// Отчёт по остаткам (Excel)
router.get('/stock', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [{ model: Category }],
      order: [['category_id', 'ASC'], ['name', 'ASC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Остатки товаров');

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Название', key: 'name', width: 40 },
      { header: 'Категория', key: 'category', width: 20 },
      { header: 'Цена закупки', key: 'purchase', width: 15 },
      { header: 'Цена продажи', key: 'sale', width: 15 },
      { header: 'Остаток', key: 'stock', width: 10 },
      { header: 'Срок годности', key: 'expiration', width: 15 }
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6366F1' } };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    products.forEach(p => {
      const row = worksheet.addRow({
        id: p.product_id,
        name: p.name,
        category: p.Category?.name || '',
        purchase: Number(p.purchase_price).toFixed(2),
        sale: Number(p.sale_price).toFixed(2),
        stock: p.stock_quantity,
        expiration: p.expiration_date || ''
      });
      
      if (p.stock_quantity < 10) {
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEBEE' } };
      }
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=stock_report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка генерации отчёта' });
  }
});

// Отчёт по просроченным товарам (PDF)
router.get('/expired', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { status: 'active' },
      include: [{ model: Category }]
    });

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const regularFont = pickExistingFont(FONT_REGULAR_CANDIDATES);
    const boldFont = pickExistingFont(FONT_BOLD_CANDIDATES);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=expired_products.pdf');
    doc.pipe(res);

    doc.fontSize(20).font(boldFont || 'Helvetica-Bold').text('Stock report', { align: 'center' });
    doc.fontSize(12).font(regularFont || 'Helvetica').text(`Generated: ${new Date().toLocaleDateString('en-US')}`, { align: 'center' });
    doc.moveDown();

    doc.fontSize(14).font(boldFont || 'Helvetica-Bold').text(`Total products: ${products.length}`, { underline: true });
    doc.moveDown();

    products.forEach((p, idx) => {
      doc.fontSize(11).font(boldFont || 'Helvetica-Bold').text(`${idx + 1}. ${p.name}`);
      doc.fontSize(10).font(regularFont || 'Helvetica');
      doc.text(`Category: ${p.Category?.name || '-'}`);
      doc.text(`Stock left: ${p.stock_quantity || 0} pcs.`);
      if (p.expiration_date) doc.text(`Expiration date: ${p.expiration_date}`);
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка генерации отчёта' });
  }
});

// Отчёт по продажам (Excel)
router.get('/sales', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const { startDate, endDate, categoryId, storeId } = req.query;

    const where = {};
    if (startDate) where.order_date = { [Op.gte]: startDate };
    if (endDate) where.order_date = { ...where.order_date, [Op.lte]: endDate };
    if (storeId) where.store_id = storeId;

    const orders = await Order.findAll({
      where,
      include: [
        { model: Store },
        { model: OrderItem, include: [{ model: Product, include: [{ model: Category }] }] }
      ],
      order: [['order_date', 'DESC']]
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Продажи');

    worksheet.columns = [
      { header: '№ Заказа', key: 'orderId', width: 12 },
      { header: 'Дата', key: 'date', width: 15 },
      { header: 'Магазин', key: 'store', width: 25 },
      { header: 'Товар', key: 'product', width: 35 },
      { header: 'Категория', key: 'category', width: 15 },
      { header: 'Кол-во', key: 'qty', width: 8 },
      { header: 'Цена', key: 'price', width: 12 },
      { header: 'Сумма', key: 'total', width: 12 }
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6366F1' } };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    let totalRevenue = 0;

    orders.forEach(order => {
      order.OrderItems?.forEach(item => {
        const row = worksheet.addRow({
          orderId: order.order_id,
          date: new Date(order.order_date).toLocaleDateString('ru-RU'),
          store: order.Store?.name || '',
          product: item.Product?.name || '',
          category: item.Product?.Category?.name || '',
          qty: item.quantity,
          price: Number(item.price_at_time).toFixed(2),
          total: (Number(item.price_at_time) * item.quantity).toFixed(2)
        });
        totalRevenue += Number(item.price_at_time) * item.quantity;
      });
    });

    worksheet.addRow([]);
    const totalRow = worksheet.addRow({ product: 'ИТОГО', total: Number(totalRevenue).toFixed(2) });
    totalRow.font = { bold: true };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=sales_report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка генерации отчёта' });
  }
});

// Отчёт по продажам (PDF)
router.get('/sales-pdf', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        { model: Store },
        { model: OrderItem, include: [{ model: Product }] }
      ],
      order: [['order_date', 'DESC']]
    });

    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const regularFont = pickExistingFont(FONT_REGULAR_CANDIDATES);
    const boldFont = pickExistingFont(FONT_BOLD_CANDIDATES);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=sales_report.pdf');
    doc.pipe(res);

    doc.fontSize(20).font(boldFont || 'Helvetica-Bold').text('Sales report', { align: 'center' });
    doc.fontSize(12).font(regularFont || 'Helvetica').text(`Generated: ${new Date().toLocaleDateString('en-US')}`, { align: 'center' });
    doc.moveDown();

    let totalRevenue = 0;
    let totalOrders = 0;

    for (const order of orders) {
      if (order.status === 'выдан' || order.status === 'оформлен' || order.status === 'completed' || order.status === 'processing') {
        doc.fontSize(14).font(boldFont || 'Helvetica-Bold').text(`Order #${order.order_id}`, { continued: false });
        doc.fontSize(10).font(regularFont || 'Helvetica');
        doc.text(`Date: ${new Date(order.order_date).toLocaleDateString('en-US')}`);
        doc.text(`Store: ${order.Store?.name || '-'}`);
        doc.text(`Amount: ${Number(order.total_amount).toFixed(0)} ₽`);
        doc.text(`Status: ${order.status}`);
        doc.moveDown(0.5);
        
        totalRevenue += Number(order.total_amount) || 0;
        totalOrders++;
      }
    }

    doc.moveDown();
    doc.fontSize(16).font(boldFont || 'Helvetica-Bold');
    doc.text(`Total orders: ${totalOrders}`);
    doc.text(`Total revenue: ${Number(totalRevenue).toFixed(0)} ₽`);

    doc.end();
  } catch (error) {
    res.status(500).json({ error: 'Ошибка генерации отчёта' });
  }
});

// Статистика для дашборда
router.get('/dashboard', authMiddleware, requireRole('admin', 'merchandiser'), async (req, res) => {
  try {
    const [totalRevenue, totalOrders, lowStockCount, totalProductsCount] = await Promise.all([
      Order.sum('total_amount'),
      Order.count(),
      Product.count({ where: { stock_quantity: { [Op.lt]: 10 }, status: 'active' } }),
      Product.count({ where: { status: 'active' } })
    ]);

    // ТОП-5 товаров по продажам
    let topProducts = []
    try {
      const topProductsRaw = await OrderItem.findAll({
        attributes: ['product_id', [require('sequelize').fn('SUM', require('sequelize').col('quantity')), 'total_sold']],
        include: [{ model: Product, attributes: ['name'] }],
        group: ['product_id', 'Product.name'],
        order: [[require('sequelize').fn('SUM', require('sequelize').col('quantity')), 'DESC']],
        limit: 5,
        raw: false
      });
      topProducts = topProductsRaw.map(p => ({
        name: p.Product?.name || '',
        sold: parseInt(p.dataValues?.total_sold || 0)
      })).filter(p => p.name)
    } catch (e) {
      console.error('Error getting top products:', e)
    }

    // Бонусная статистика
    let bonusStatsData = { total: 0, earned: 0, spent: 0 }
    try {
      const bonusStatsRaw = await BonusTransaction.findAll({
        attributes: [
          [require('sequelize').fn('SUM', require('sequelize').col('amount')), 'total'],
          [require('sequelize').fn('SUM', require('sequelize').literal('CASE WHEN amount > 0 THEN amount ELSE 0 END')), 'earned'],
          [require('sequelize').fn('SUM', require('sequelize').literal('CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END')), 'spent']
        ]
      });
      if (bonusStatsRaw[0]?.dataValues) {
        bonusStatsData = {
          total: parseInt(bonusStatsRaw[0].dataValues.total) || 0,
          earned: parseInt(bonusStatsRaw[0].dataValues.earned) || 0,
          spent: parseInt(bonusStatsRaw[0].dataValues.spent) || 0
        }
      }
    } catch (e) {
      console.error('Error getting bonus stats:', e)
    }

    res.json({
      totalRevenue: totalRevenue || 0,
      totalOrders: totalOrders || 0,
      lowStockCount: lowStockCount || 0,
      totalProductsCount: totalProductsCount || 0,
      topProducts,
      bonusStats: bonusStatsData
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка получения статистики' });
  }
});

module.exports = router;
