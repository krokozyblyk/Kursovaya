const fs = require('fs');
const path = require('path');
const {
  sequelize,
  User,
  Category,
  Product,
  ProductPhoto,
  Animal,
  AnimalPhoto,
  ZooPassport,
  Service,
  Promotion,
  Store,
  Cart,
  Favorite,
  Order,
  BonusTransaction,
  Notification,
  ServiceBooking,
  AnimalReservation
} = require('../models');

async function run() {
  await sequelize.authenticate();

  const absoluteOrFallback = (url, fallback) => {
    const raw = (url || '').trim();
    if (!raw) return fallback;
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    return fallback;
  };

  const usersRaw = await User.findAll({
    attributes: ['user_id', 'last_name', 'first_name', 'middle_name', 'email', 'city', 'role', 'avatar_url', 'bonus_balance'],
    order: [['user_id', 'ASC']]
  });

  const passwordByEmail = {
    'admin@prizma.ru': 'Password1',
    'merch@prizma.ru': 'Password1',
    'client@mail.ru': 'Password1',
    'anna@mail.ru': 'Password1',
    'alex@mail.ru': 'Password1',
    'maria@mail.ru': 'Password1',
    'elena@mail.ru': 'Password1',
    'dmitry@mail.ru': 'Password1'
  };

  const users = usersRaw.map((u) => {
    const data = u.toJSON();
    return {
      ...data,
      password: passwordByEmail[data.email] || 'Password1'
    };
  });

  const categories = (await Category.findAll({ order: [['category_id', 'ASC']] })).map((v) => v.toJSON());

  const productsRaw = await Product.findAll({
    include: [{ model: Category }, { model: ProductPhoto }],
    order: [['product_id', 'ASC']]
  });
  const products = productsRaw.map((v) => {
    const p = v.toJSON();
    p.ProductPhotos = (p.ProductPhotos || []).map((photo, idx) => ({
      ...photo,
      photo_url: absoluteOrFallback(
        photo.photo_url,
        `https://images.pexels.com/photos/8434678/pexels-photo-8434678.jpeg?w=900&seed=product${p.product_id}-${idx}`
      )
    }));
    return p;
  });

  const animalsRaw = await Animal.findAll({
    include: [{ model: AnimalPhoto }, { model: ZooPassport }],
    order: [['animal_id', 'ASC']]
  });
  const animals = animalsRaw.map((v) => {
    const a = v.toJSON();
    a.AnimalPhotos = (a.AnimalPhotos || []).map((photo, idx) => ({
      ...photo,
      photo_url: absoluteOrFallback(
        photo.photo_url,
        `https://images.pexels.com/photos/4587991/pexels-photo-4587991.jpeg?w=900&seed=animal${a.animal_id}-${idx}`
      )
    }));
    return a;
  });

  const services = (await Service.findAll({ order: [['service_id', 'ASC']] })).map((v) => {
    const s = v.toJSON();
    const byName = {
      'Груминг': 'https://images.pexels.com/photos/6816856/pexels-photo-6816856.jpeg?w=900',
      'Дрессировка': 'https://images.pexels.com/photos/8434728/pexels-photo-8434728.jpeg?w=900',
      'Ветеринар': 'https://images.pexels.com/photos/6235233/pexels-photo-6235233.jpeg?w=900',
      'Передержка': 'https://images.pexels.com/photos/6568956/pexels-photo-6568956.jpeg?w=900'
    };
    s.photo_url = absoluteOrFallback(
      s.photo_url,
      byName[s.name] || 'https://images.pexels.com/photos/5731866/pexels-photo-5731866.jpeg?w=900'
    );
    return s;
  });
  const promotions = (await Promotion.findAll({ order: [['promotion_id', 'ASC']] })).map((v) => v.toJSON());
  const stores = (await Store.findAll({ order: [['store_id', 'ASC']] })).map((v) => v.toJSON());
  const cart = (await Cart.findAll({ order: [['cart_id', 'ASC']] })).map((v) => v.toJSON());
  const favorites = (await Favorite.findAll({ order: [['favorite_id', 'ASC']] })).map((v) => v.toJSON());
  const orders = (await Order.findAll({ order: [['order_id', 'DESC']] })).map((v) => v.toJSON());
  const bonus = (await BonusTransaction.findAll({ order: [['transaction_id', 'DESC']] })).map((v) => v.toJSON());
  const notifications = (await Notification.findAll({ order: [['notification_id', 'DESC']] })).map((v) => v.toJSON());
  const serviceBookings = (await ServiceBooking.findAll({ order: [['booking_id', 'DESC']] })).map((v) => v.toJSON());
  const animalReservations = (await AnimalReservation.findAll({ order: [['reservation_id', 'DESC']] })).map((v) => v.toJSON());

  const payload = {
    users,
    categories,
    products,
    animals,
    services,
    promotions,
    stores,
    cart,
    favorites,
    orders,
    bonus,
    notifications,
    service_bookings: serviceBookings,
    animal_reservations: animalReservations
  };

  const outPath = path.resolve(__dirname, '../../../proect mobile/kursovaya/assets/data/mobile_seed.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');

  console.log(`Exported mobile seed: ${outPath}`);
  await sequelize.close();
}

run().catch(async (e) => {
  console.error(e);
  try {
    await sequelize.close();
  } catch (_) {}
  process.exit(1);
});
