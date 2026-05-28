const { sequelize, Order, OrderItem, Product } = require('../models');

async function run() {
  try {
    await sequelize.authenticate();

    const [ordersCount, orderItemsCount, activeProductsCount] = await Promise.all([
      Order.count(),
      OrderItem.count(),
      Product.count({ where: { status: 'active' } })
    ]);

    const revenue = Number((await Order.sum('total_amount')) || 0);
    const lowStock = await Product.count({ where: { status: 'active', stock_quantity: { [require('sequelize').Op.lt]: 10 } } });

    const topProductsRaw = await OrderItem.findAll({
      attributes: [
        [require('sequelize').col('OrderItem.product_id'), 'product_id'],
        [require('sequelize').fn('SUM', require('sequelize').col('OrderItem.quantity')), 'sold']
      ],
      include: [{ model: Product, attributes: ['name'] }],
      group: ['OrderItem.product_id', 'Product.product_id', 'Product.name'],
      order: [[require('sequelize').fn('SUM', require('sequelize').col('OrderItem.quantity')), 'DESC']],
      limit: 5
    });

    const topProducts = topProductsRaw.map((row) => ({
      name: row.Product?.name,
      sold: Number(row.dataValues?.sold || 0)
    }));

    console.log('Smoke report checks:');
    console.log(`- Orders count: ${ordersCount}`);
    console.log(`- Order items count: ${orderItemsCount}`);
    console.log(`- Revenue: ${revenue}`);
    console.log(`- Active products: ${activeProductsCount}`);
    console.log(`- Low stock products: ${lowStock}`);
    console.log(`- Top products rows: ${topProducts.length}`);

    if (ordersCount > 0 && revenue <= 0) throw new Error('Revenue should be > 0 when orders exist');
    if (orderItemsCount > 0 && topProducts.length === 0) throw new Error('Top products should not be empty when order items exist');

    console.log('Smoke checks passed.');
    process.exit(0);
  } catch (error) {
    console.error('Smoke checks failed:', error.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

run();
