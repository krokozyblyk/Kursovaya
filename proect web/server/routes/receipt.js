const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const fs = require('fs');
const { Order, OrderItem, Product, Store, User, ZooPassport, Animal } = require('../models');
const { authMiddleware } = require('../middleware/auth');

const FONT_REGULAR_CANDIDATES = [
  'C:/Windows/Fonts/arial.ttf',
  'C:/Windows/Fonts/segoeui.ttf'
];

const FONT_BOLD_CANDIDATES = [
  'C:/Windows/Fonts/arialbd.ttf',
  'C:/Windows/Fonts/segoeuib.ttf'
];

const pickExistingFont = (candidates) => candidates.find((fontPath) => fs.existsSync(fontPath));

// Генерация PDF-чека
router.get('/:orderId', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { order_id: req.params.orderId },
      include: [
        { model: Store },
        { model: OrderItem, include: [{ model: Product }] },
        { model: User, attributes: ['first_name', 'last_name', 'email'] }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    // Только админ, товаровед или владелец заказа могут скачать чек
    if (req.user.role !== 'admin' && req.user.role !== 'merchandiser' && order.user_id !== req.user.user_id) {
      return res.status(403).json({ error: 'Нет доступа' });
    }

    // Создаём PDF
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const regularFont = pickExistingFont(FONT_REGULAR_CANDIDATES);
    const boldFont = pickExistingFont(FONT_BOLD_CANDIDATES);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt_${order.order_id}.pdf`);
    
    doc.pipe(res);

    // Заголовок
    doc.fontSize(24).font(boldFont || 'Helvetica-Bold').text('PRIZMA', { align: 'center' });
    doc.fontSize(12).font(regularFont || 'Helvetica').text('Pet store chain', { align: 'center' });
    doc.moveDown();

    // Информация о заказе
    doc.fontSize(16).font(boldFont || 'Helvetica-Bold').text(`Order receipt #${order.order_id}`, { align: 'center' });
    doc.moveDown();

    doc.fontSize(11).font(regularFont || 'Helvetica');
    doc.text(`Date: ${new Date(order.order_date).toLocaleDateString('en-US')}`);
    doc.text(`Status: ${order.status}`);
    doc.text(`Store: ${order.Store?.name || 'Not specified'}`);
    doc.text(`Address: ${order.Store?.address || ''}`);
    doc.text(`Pickup: ${order.delivery_date} at ${order.delivery_time}`);
    doc.moveDown();

    // Покупатель
    doc.fontSize(12).font(boldFont || 'Helvetica-Bold').text('Customer:');
    doc.fontSize(11).font(regularFont || 'Helvetica');
    doc.text(`${order.User?.last_name || ''} ${order.User?.first_name || ''}`);
    doc.text(order.User?.email || '');
    doc.moveDown();

    // Товары
    doc.fontSize(14).font(boldFont || 'Helvetica-Bold').text('Products and services:', { underline: true });
    doc.moveDown(0.5);

    // Заголовки таблицы
    const tableTop = doc.y;
    doc.fontSize(10).font(boldFont || 'Helvetica-Bold');
    doc.text('Item', 50, tableTop, { width: 250 });
    doc.text('Qty', 310, tableTop, { width: 50, align: 'center' });
    doc.text('Price', 370, tableTop, { width: 70, align: 'right' });
    doc.text('Amount', 450, tableTop, { width: 70, align: 'right' });

    doc.moveTo(50, tableTop + 15).lineTo(530, tableTop + 15).stroke();

    let y = tableTop + 25;
    doc.fontSize(10).font(regularFont || 'Helvetica');

    order.OrderItems?.forEach((item, idx) => {
      const price = Number(item.price_at_time) || 0;
      const sum = price * item.quantity;
      
      doc.text(item.Product?.name || 'Product', 50, y, { width: 250 });
      doc.text(item.quantity.toString(), 310, y, { width: 50, align: 'center' });
      doc.text(`${price.toFixed(0)} ₽`, 370, y, { width: 70, align: 'right' });
      doc.text(`${sum.toFixed(0)} ₽`, 450, y, { width: 70, align: 'right' });
      
      y += 20;
      
      // Если это животное - добавляем зоопаспорт
      if (item.Product?.category_id === 5) { // категория "Животные"
        // Здесь можно добавить информацию о зоопаспорте
      }
      
      if (idx < order.OrderItems.length - 1) {
        doc.moveTo(50, y).lineTo(530, y).stroke();
        y += 10;
      }
    });

    y += 15;
    doc.moveTo(50, y).lineTo(530, y).stroke();
    y += 15;

    // Итого
    doc.fontSize(12).font(boldFont || 'Helvetica-Bold');
    doc.text('Subtotal:', 370, y, { width: 70, align: 'right' });
    doc.text(`${(Number(order.total_without_discount) || Number(order.total_amount)).toFixed(0)} ₽`, 450, y, { width: 70, align: 'right' });
    
    y += 20;
    if (order.total_without_discount && order.total_without_discount > order.total_amount) {
      doc.text('Discount:', 370, y, { width: 70, align: 'right' });
      doc.text(`-${(Number(order.total_without_discount) - Number(order.total_amount)).toFixed(0)} ₽`, 450, y, { width: 70, align: 'right' });
      y += 20;
    }

    if (order.bonus_used > 0) {
      doc.text('Bonuses used:', 370, y, { width: 70, align: 'right' });
      doc.text(`-${order.bonus_used} ₽`, 450, y, { width: 70, align: 'right' });
      y += 20;
    }

    y += 5;
    doc.moveTo(450, y).lineTo(530, y).stroke();
    y += 10;
    
    doc.fontSize(16).font(boldFont || 'Helvetica-Bold').fillColor('#6366f1');
    doc.text('TOTAL:', 370, y, { width: 70, align: 'right' });
    doc.text(`${Number(order.total_amount).toFixed(0)} ₽`, 450, y, { width: 70, align: 'right' });
    
    doc.fillColor('black');
    y += 30;

    // Бонусы
    if (order.bonus_earned > 0) {
      doc.fontSize(12).font(boldFont || 'Helvetica-Bold').fillColor('#f59e0b');
      doc.text(`Bonuses earned: +${order.bonus_earned}`, { align: 'center' });
      doc.fillColor('black');
      y += 20;
    }

    // Способ оплаты
    doc.fontSize(11).font(regularFont || 'Helvetica');
    doc.text(`Payment method: ${order.payment_method === 'card' ? 'Card online' : 'Cash in store'}`, { align: 'center' });
    y += 30;

    // Футер
    doc.moveTo(50, y).lineTo(530, y).stroke();
    y += 15;
    
    doc.fontSize(10).font(regularFont || 'Helvetica').text('Thank you for shopping at PRIZMA!', { align: 'center' });
    doc.text('8 (800) 123-45-67 | info@prizma.ru', { align: 'center' });
    doc.text('www.prizma.ru', { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Ошибка генерации чека:', error);
    res.status(500).json({ error: 'Ошибка генерации чека' });
  }
});

module.exports = router;
