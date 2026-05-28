const bcrypt = require('bcrypt');
const {
  User,
  Category,
  Store,
  Product,
  ProductPhoto,
  Service,
  Animal,
  AnimalPhoto,
  ZooPassport,
  Promotion,
  WeeklyProduct,
  WeeklyService,
} = require('../models');

async function ensureBaseData() {
  const counts = {
    users: await User.count(),
    categories: await Category.count(),
    stores: await Store.count(),
    products: await Product.count(),
    services: await Service.count(),
    animals: await Animal.count(),
  };

  // 1) Ensure merch/admin exist for ownership fields
  const hashedPassword = await bcrypt.hash('Password1', 10);
  let admin = await User.findOne({ where: { role: 'admin' } });
  if (!admin) {
    admin = await User.create({
      last_name: 'Админов',
      first_name: 'Админ',
      middle_name: 'Админович',
      email: 'admin@prizma.ru',
      password_hash: hashedPassword,
      city: 'Москва',
      role: 'admin',
      bonus_balance: 0,
    });
  }

  let merch = await User.findOne({ where: { role: 'merchandiser' } });
  if (!merch) {
    merch = await User.create({
      last_name: 'Товароведов',
      first_name: 'Товаровед',
      middle_name: 'Товароведович',
      email: 'merch@prizma.ru',
      password_hash: hashedPassword,
      city: 'Москва',
      role: 'merchandiser',
      bonus_balance: 0,
    });
  }

  // 2) Categories (minimum needed for catalog/promos)
  if (counts.categories === 0) {
    await Promise.all([
      Category.create({ name: 'Корм' }),
      Category.create({ name: 'Игрушки' }),
      Category.create({ name: 'Аксессуары' }),
      Category.create({ name: 'Дрессировка' }),
      Category.create({ name: 'Уход и гигиена' }),
    ]);
  }

  const categories = await Category.findAll({ order: [['category_id', 'ASC']] });
  const byName = new Map(categories.map((c) => [c.name, c]));
  const catFood = byName.get('Корм') || categories[0];
  const catToys = byName.get('Игрушки') || categories[1];
  const catAccessories = byName.get('Аксессуары') || categories[2];
  const catCare = byName.get('Уход и гигиена') || categories[4];

  // 3) Stores: keep existing migrated stores (don’t duplicate)
  if (counts.stores === 0) {
    await Promise.all([
      Store.create({ name: 'Призма - Центр', address: 'Москва, ул. Тверская, 15', latitude: 55.7608, longitude: 37.5907, rating: 4.8, working_hours: '09:00-21:00' }),
      Store.create({ name: 'Призма - Юг', address: 'Москва, Варшавское ш., 26', latitude: 55.7060, longitude: 37.6237, rating: 4.5, working_hours: '10:00-20:00' }),
      Store.create({ name: 'Призма - Север', address: 'Москва, Дмитровское ш., 89', latitude: 55.8354, longitude: 37.5652, rating: 4.6, working_hours: '09:00-21:00' }),
      Store.create({ name: 'Призма - Восток', address: 'Москва, Щёлковское ш., 12', latitude: 55.8100, longitude: 37.7950, rating: 4.3, working_hours: '10:00-20:00' }),
      Store.create({ name: 'Призма - Запад', address: 'Москва, Кутузовский пр-т, 45', latitude: 55.7574, longitude: 37.5360, rating: 4.7, working_hours: '09:00-21:00' }),
    ]);
  }

  const stores = await Store.findAll({ order: [['store_id', 'ASC']] });
  const store1 = stores[0];

  // 4) Products + photos
  if (counts.products === 0) {
    const products = await Promise.all([
      Product.create({
        category_id: catFood?.category_id,
        name: 'Ройал Канин Макси для взрослых собак 15 кг',
        purchase_price: 2800,
        sale_price: 3990,
        stock_quantity: 45,
        production_date: '2026-02-01',
        expiration_date: '2027-02-01',
        description: 'Сухой корм для взрослых собак крупных пород 26-44 кг. Поддержка суставов.',
        composition: 'Дегидрированная птица, кукуруза, пшеница, животные жиры.',
        bonus_eligible: true,
        rating: 4.8,
        status: 'active',
      }),
      Product.create({
        category_id: catFood?.category_id,
        name: 'Ройал Канин Индор для кошек 4 кг',
        purchase_price: 1100,
        sale_price: 1590,
        stock_quantity: 60,
        production_date: '2026-01-15',
        expiration_date: '2027-01-15',
        description: 'Для кошек с низкой активностью. Уменьшает запах.',
        composition: 'Дегидрированная птица, рис, кукуруза, животные жиры.',
        bonus_eligible: true,
        rating: 4.6,
        status: 'active',
      }),
      Product.create({
        category_id: catToys?.category_id,
        name: 'Конг Классик красный L',
        purchase_price: 800,
        sale_price: 1290,
        stock_quantity: 60,
        production_date: '2025-01-01',
        expiration_date: '2030-01-01',
        description: 'Сверхпрочная резиновая игрушка. Можно наполнить лакомствами.',
        composition: '100% натуральный каучук.',
        bonus_eligible: true,
        rating: 4.8,
        status: 'active',
      }),
      Product.create({
        category_id: catAccessories?.category_id,
        name: 'Трикси Переноска для кошек 48 см',
        purchase_price: 1100,
        sale_price: 1590,
        stock_quantity: 30,
        production_date: '2025-04-01',
        expiration_date: '2030-04-01',
        description: 'Пластиковая переноска с верхней и боковой дверцей.',
        composition: 'PP пластик, металлическая решётка.',
        bonus_eligible: true,
        rating: 4.6,
        status: 'active',
      }),
      Product.create({
        category_id: catCare?.category_id,
        name: 'Трикси Шампунь с алоэ 250 мл',
        purchase_price: 350,
        sale_price: 490,
        stock_quantity: 80,
        production_date: '2025-04-01',
        expiration_date: '2027-04-01',
        description: 'Мягкий шампунь с алоэ вера. Без парабенов и SLS.',
        composition: 'Вода, кокамидопропилбетаин, алоэ вера.',
        bonus_eligible: true,
        rating: 4.5,
        status: 'active',
      }),
    ]);

    const photoDefaults = [
      'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400',
      'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=400',
      'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=400',
      'https://images.unsplash.com/photo-1581888227599-779811939961?w=400',
    ];

    await Promise.all(
      products.map((p, idx) =>
        ProductPhoto.create({ product_id: p.product_id, photo_url: photoDefaults[idx % photoDefaults.length], sort_order: 1 }),
      ),
    );

    // Weekly products
    await Promise.all(products.slice(0, 4).map((p) => WeeklyProduct.create({ product_id: p.product_id, week_start_date: new Date().toISOString().split('T')[0] })));

    // Simple promotions
    const today = new Date();
    const end = new Date(today);
    end.setDate(end.getDate() + 21);
    await Promise.all([
      Promotion.create({ category_id: catFood?.category_id, name: 'Скидка на корм', discount_percent: 15, start_date: today.toISOString().split('T')[0], end_date: end.toISOString().split('T')[0] }),
      Promotion.create({ category_id: catCare?.category_id, name: 'Уход за питомцами -10%', discount_percent: 10, start_date: today.toISOString().split('T')[0], end_date: end.toISOString().split('T')[0] }),
    ]);
  }

  // 5) Services + weekly services
  if (counts.services === 0) {
    const services = await Promise.all([
      Service.create({ user_id: merch.user_id, name: 'Груминг', description: 'Стрижка, купание, чистка ушей и когтей.', price: 2500, photo_url: 'https://images.pexels.com/photos/6816856/pexels-photo-6816856.jpeg?w=400' }),
      Service.create({ user_id: merch.user_id, name: 'Дрессировка', description: 'Индивидуальные занятия с кинологом.', price: 1500, photo_url: 'https://images.pexels.com/photos/8434728/pexels-photo-8434728.jpeg?w=400' }),
      Service.create({ user_id: merch.user_id, name: 'Ветеринар', description: 'Осмотр, консультация, лечение.', price: 1200, photo_url: 'https://images.pexels.com/photos/6235233/pexels-photo-6235233.jpeg?w=400' }),
      Service.create({ user_id: merch.user_id, name: 'Передержка', description: 'Временное содержание с кормлением.', price: 1000, photo_url: 'https://images.pexels.com/photos/6568956/pexels-photo-6568956.jpeg?w=400' }),
    ]);
    await Promise.all(services.map((s) => WeeklyService.create({ service_id: s.service_id, week_start_date: new Date().toISOString().split('T')[0] })));
  }

  // 6) Animals + photos + passports
  if (counts.animals === 0 && store1) {
    const animals = await Promise.all([
      Animal.create({ store_id: store1.store_id, name: 'Бадди', breed: 'Golden Retriever', age: 2, price: 45000, status: 'available', description: 'Дружелюбный и игривый мальчик. Привит, приучен к туалету.' }),
      Animal.create({ store_id: store1.store_id, name: 'Мурка', breed: 'British Shorthair', age: 1, price: 25000, status: 'available', description: 'Спокойная и ласковая девочка. Голубой окрас.' }),
      Animal.create({ store_id: store1.store_id, name: 'Луна', breed: 'Siberian Husky', age: 1, price: 50000, status: 'available', description: 'Энергичная девочка с голубыми глазами.' }),
    ]);

    const animalPhotoUrls = [
      'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400',
      'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400',
      'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=400',
    ];

    for (let i = 0; i < animals.length; i++) {
      await AnimalPhoto.create({ animal_id: animals[i].animal_id, photo_url: animalPhotoUrls[i] });
      await ZooPassport.create({
        animal_id: animals[i].animal_id,
        passport_number: `PRZ-PG-${animals[i].animal_id}`,
        color: 'Серый',
        gender: i % 2 === 0 ? 'male' : 'female',
        birth_date: '2025-01-01',
        vaccines: JSON.stringify(['Бешенство (2026-01-10)']),
        parasites_treatments: JSON.stringify(['Дегельминтизация (2026-01-10)']),
        microchip_number: `ID${1000000000000 + animals[i].animal_id}`,
        vet_clinic: 'Ветеринарная клиника "Призма"',
        vet_phone: '+7 (495) 123-45-67',
      });
    }
  }

  return {
    seeded: {
      products: counts.products === 0,
      services: counts.services === 0,
      animals: counts.animals === 0,
      categories: counts.categories === 0,
      stores: counts.stores === 0,
    },
  };
}

module.exports = { ensureBaseData };

