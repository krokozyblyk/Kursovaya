const bcrypt = require('bcrypt');
const {
  User, Category, Store, Animal, ZooPassport, AnimalPhoto,
  Service, Product, ProductPhoto, Promotion, WeeklyProduct, WeeklyService,
  Cart, Favorite, Review, Notification, Order, OrderItem, BonusTransaction
} = require('../models');

async function seedDatabase() {
  try {
    // Очищаем ВСЁ
    await BonusTransaction.destroy({ where: {} });
    await OrderItem.destroy({ where: {} });
    await Order.destroy({ where: {} });
    await Notification.destroy({ where: {} });
    await Review.destroy({ where: {} });
    await Favorite.destroy({ where: {} });
    await Cart.destroy({ where: {} });
    await WeeklyService.destroy({ where: {} });
    await WeeklyProduct.destroy({ where: {} });
    await Promotion.destroy({ where: {} });
    await ProductPhoto.destroy({ where: {} });
    await AnimalPhoto.destroy({ where: {} });
    await ZooPassport.destroy({ where: {} });
    await Product.destroy({ where: {} });
    await Animal.destroy({ where: {} });
    await Service.destroy({ where: {} });
    await Store.destroy({ where: {} });
    await Category.destroy({ where: {} });
    await User.destroy({ where: {} });

    console.log('🌱 Начало наполнения базы данных...');

    // 1. Users
    const hashedPassword = await bcrypt.hash('Password1', 10);
    
    const admin = await User.create({ last_name: 'Админов', first_name: 'Админ', middle_name: 'Админович', email: 'admin@prizma.ru', password_hash: hashedPassword, city: 'Москва', role: 'admin', bonus_balance: 0 });
    const merch = await User.create({ last_name: 'Товароведов', first_name: 'Товаровед', middle_name: 'Товароведович', email: 'merch@prizma.ru', password_hash: hashedPassword, city: 'Москва', role: 'merchandiser', bonus_balance: 0 });
    const client = await User.create({ last_name: 'Иванов', first_name: 'Иван', middle_name: 'Иванович', email: 'client@mail.ru', password_hash: hashedPassword, city: 'Москва', role: 'client', bonus_balance: 150 });
    const user2 = await User.create({ last_name: 'Петрова', first_name: 'Анна', middle_name: 'Сергеевна', email: 'anna@mail.ru', password_hash: hashedPassword, city: 'Москва', role: 'client', bonus_balance: 50 });
    const user3 = await User.create({ last_name: 'Сидоров', first_name: 'Алексей', middle_name: 'Петрович', email: 'alex@mail.ru', password_hash: hashedPassword, city: 'Подольск', role: 'client', bonus_balance: 200 });
    const user4 = await User.create({ last_name: 'Козлова', first_name: 'Мария', middle_name: 'Ивановна', email: 'maria@mail.ru', password_hash: hashedPassword, city: 'Москва', role: 'client', bonus_balance: 75 });
    const user5 = await User.create({ last_name: 'Смирнова', first_name: 'Елена', middle_name: 'Владимировна', email: 'elena@mail.ru', password_hash: hashedPassword, city: 'Москва', role: 'client', bonus_balance: 300 });
    const user6 = await User.create({ last_name: 'Волков', first_name: 'Дмитрий', middle_name: 'Андреевич', email: 'dmitry@mail.ru', password_hash: hashedPassword, city: 'Москва', role: 'client', bonus_balance: 100 });

console.log('✅ Пользователи: 8');

    // 2. Categories
    const корм = await Category.create({ name: 'Корм' });
    const игрушки = await Category.create({ name: 'Игрушки' });
    const аксессуары = await Category.create({ name: 'Аксессуары' });
    const дрессировка = await Category.create({ name: 'Дрессировка' });
    const уход = await Category.create({ name: 'Уход и гигиена' });

    console.log('✅ Категории: 5');

    // 3. Stores ( названия "Призма", координаты реальных магазинов "4 лапы")
    const stores = await Promise.all([
      Store.create({ name: 'Призма - Центр', address: 'Москва, ул. Тверская, 15', latitude: 55.7608, longitude: 37.5907, rating: 4.8, working_hours: '09:00-21:00' }),
      Store.create({ name: 'Призма - Юг', address: 'Москва, Варшавское ш., 26', latitude: 55.7060, longitude: 37.6237, rating: 4.5, working_hours: '10:00-20:00' }),
      Store.create({ name: 'Призма - Север', address: 'Москва, Дмитровское ш., 89', latitude: 55.8354, longitude: 37.5652, rating: 4.6, working_hours: '09:00-21:00' }),
      Store.create({ name: 'Призма - Восток', address: 'Москва, Щёлковское ш., 12', latitude: 55.8100, longitude: 37.7950, rating: 4.3, working_hours: '10:00-20:00' }),
      Store.create({ name: 'Призма - Запад', address: 'Москва, Кутузовский пр-т, 45', latitude: 55.7574, longitude: 37.5360, rating: 4.7, working_hours: '09:00-21:00' }),
      Store.create({ name: 'Призма - Подольск', address: 'Подольск, ул. Ленина, 32', latitude: 55.5388, longitude: 37.5410, rating: 4.4, working_hours: '10:00-20:00' })
    ]);

    console.log('✅ Магазины: 6');

// 4. Products - Russian
    const products = await Promise.all([
      // Корм для собак
      Product.create({ category_id: корм.category_id, name: 'Ройал Канин Макси для взрослых собак 15 кг', purchase_price: 2800, sale_price: 3990, stock_quantity: 45, production_date: '2026-02-01', expiration_date: '2027-02-01', description: 'Сухой корм для взрослых собак крупных пород 26-44 кг. Поддержка суставов.', composition: 'Дегидрированная птица, кукуруза, пшеница, животные жиры, мука кукурузная, мука пшеничная, жом свекловичный, рыбий жир.', bonus_eligible: true, rating: 4.8, status: 'active' }),
      Product.create({ category_id: корм.category_id, name: 'Ройал Канин Индор для кошек 4 кг', purchase_price: 1100, sale_price: 1590, stock_quantity: 60, production_date: '2026-01-15', expiration_date: '2027-01-15', description: 'Для кошек с низкой активностью. Уменьшает запах.', composition: 'Дегидрированная птица, рис, кукуруза, животные жиры, пшеница, жом свекловичный, минералы.', bonus_eligible: true, rating: 4.6, status: 'active' }),
      
      // Hill's
      Product.create({ category_id: корм.category_id, name: 'Хиллс Science Plan ЩенокSmall&Mini 12кг', purchase_price: 1400, sale_price: 1990, stock_quantity: 35, production_date: '2026-03-01', expiration_date: '2027-03-01', description: 'Для щенков до 1 года мелких пород. Содержит DHA из рыбьего жира.', composition: 'Кукуруза, дегидрированная курица и индейка, пшеница, рис, животные жиры, рыбий жир.', bonus_eligible: true, rating: 4.9, status: 'active' }),
      Product.create({ category_id: корм.category_id, name: 'Хиллс Science Plan Котёнок Курица 2кг', purchase_price: 650, sale_price: 950, stock_quantity: 70, production_date: '2026-02-20', expiration_date: '2027-02-20', description: 'Для котят до 1 года и беременных/кормящих кошек.', composition: 'Курица (19%), кукуруза, пшеница, животные жиры, рыбий жир, минералы, таурин.', bonus_eligible: true, rating: 4.8, status: 'active' }),
      
      // Purina Pro Plan
      Product.create({ category_id: корм.category_id, name: 'Пурина Про План Взрослая собака 14кг', purchase_price: 2400, sale_price: 3490, stock_quantity: 40, production_date: '2026-01-20', expiration_date: '2027-01-20', description: 'Для взрослых собак средних пород. Формула OPTIBALANCE.', composition: 'Курица (20%), рис, кукурузный глютен, животные жиры, кукуруза, жом свекловичный, минералы.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      Product.create({ category_id: корм.category_id, name: 'Пурина Про План Кошка стерил 10кг', purchase_price: 900, sale_price: 1290, stock_quantity: 55, production_date: '2026-02-01', expiration_date: '2027-02-01', description: 'Для стерилизованных кошек. Контроль веса.', composition: 'Индейка (20%), кукурузный глютен, рис, животные жиры, кукуруза, жом свекловичный, минералы.', bonus_eligible: true, rating: 4.6, status: 'active' }),
      
      // Acana
      Product.create({ category_id: корм.category_id, name: 'Акана Херитидж Взрослая собака 11.4кг', purchase_price: 3800, sale_price: 5490, stock_quantity: 20, production_date: '2026-01-10', expiration_date: '2027-01-10', description: 'Биологически соответствующий корм. 60% мясных ингредиентов.', composition: 'Свежая курица (13%), свежая индейка (7%), дегидрированная курица (13%), дегидрированная индейка (7%), свежая куриная печень (6%).', bonus_eligible: true, rating: 4.9, status: 'active' }),
      Product.create({ category_id: корм.category_id, name: 'Акана Индор для кошек 5.4кг', purchase_price: 2800, sale_price: 3990, stock_quantity: 25, production_date: '2026-02-15', expiration_date: '2027-02-15', description: 'Для домашних кошек. 75% мясных ингредиентов.', composition: 'Свежая курица (14%), свежая индейка (7%), дегидрированная курица (14%), дегидрированная индейка (7%).', bonus_eligible: true, rating: 4.9, status: 'active' }),
      
      // Grandorf
      Product.create({ category_id: корм.category_id, name: 'Грандорф Ягнёнок и рис 12кг', purchase_price: 3200, sale_price: 4490, stock_quantity: 30, production_date: '2026-01-25', expiration_date: '2027-01-25', description: 'Гипоаллергенный корм с ягнятиной и рисом. 60% мяса.', composition: 'Свежий ягнёнок (30%), дегидрированный ягнёнок (28%), рис, жир индейки.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      Product.create({ category_id: корм.category_id, name: 'Грандорф стерилизованные кошки 3кг', purchase_price: 850, sale_price: 1190, stock_quantity: 50, production_date: '2026-03-01', expiration_date: '2027-03-01', description: 'Для стерилизованных кошек. Контроль веса.', composition: 'Свежая индейка (30%), дегидрированная индейка (26%), рис, жир индейки.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      
      // Monge
      Product.create({ category_id: корм.category_id, name: 'Мондже Спесиалити ягнёнок 12кг', purchase_price: 2200, sale_price: 3190, stock_quantity: 35, production_date: '2026-02-10', expiration_date: '2027-02-10', description: 'Итальянский супер-премиум корм с ягнятиной. Богат Омега-3 и Омега-6.', composition: 'Ягнёнок (26%), рис (24%), овсянка, кукуруза, животные жиры, льняное семя.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      Product.create({ category_id: корм.category_id, name: 'Мондже Кошка Лосось 1.5кг', purchase_price: 550, sale_price: 790, stock_quantity: 80, production_date: '2026-03-10', expiration_date: '2027-03-10', description: 'Корм с лососем ��ля взрослых кошек. Богат Омега-3.', composition: 'Лосось (26%), рис, овсянка, животные жиры, лён, минералы, витамины.', bonus_eligible: true, rating: 4.6, status: 'active' }),
      
      // Brit
      Product.create({ category_id: корм.category_id, name: 'Брит Премиум взрослая собака 15кг', purchase_price: 1600, sale_price: 2290, stock_quantity: 55, production_date: '2026-02-20', expiration_date: '2027-02-20', description: 'Супер-премиум для крупных пород. 45% натуральной курицы.', composition: 'Курица (45%), рис (15%), овсянка, лососевый жир, дрожжи.', bonus_eligible: true, rating: 4.5, status: 'active' }),
      
      // Farmina N&D
      Product.create({ category_id: корм.category_id, name: 'Фармина N&D Тыква курица 2.5кг', purchase_price: 1000, sale_price: 1490, stock_quantity: 40, production_date: '2026-01-30', expiration_date: '2027-01-30', description: 'Беззерновой корм с тыквой. Низкий гликемический индекс.', composition: 'Свежая курица (50%), дегидрированная курица (20%), тыква, горох, рыбий жир.', bonus_eligible: true, rating: 4.8, status: 'active' }),
      
      // Игрушки Kong
      Product.create({ category_id: игрушки.category_id, name: 'Конг Классик красный L', purchase_price: 800, sale_price: 1290, stock_quantity: 60, production_date: '2025-01-01', expiration_date: '2030-01-01', description: 'Легендарная сверхпрочная резиновая игрушка. Можно наполнить лакомствами.', composition: '100% натуральный каучук. Без BPA. Размер L: 10×8.5 см.', bonus_eligible: true, rating: 4.8, status: 'active' }),
      Product.create({ category_id: игрушки.category_id, name: 'Конг Прорезыватель для щенков', purchase_price: 450, sale_price: 690, stock_quantity: 80, production_date: '2025-06-01', expiration_date: '2030-06-01', description: 'Мягкий резиновый прорезыватель для щенков.', composition: 'Мягкий натуральный каучук. Без BPA. Размер: 18 см.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      Product.create({ category_id: игрушки.category_id, name: 'Конг Вубба большой', purchase_price: 650, sale_price: 990, stock_quantity: 50, production_date: '2025-03-01', expiration_date: '2030-03-01', description: 'Игрушка для перетягивания с пищалкой. Прочный нейлон и резина.', composition: 'Нейлон, резина, пищалка. Размер: 30 см.', bonus_eligible: true, rating: 4.6, status: 'active' }),
      
      // Игрушки Trixie
      Product.create({ category_id: игрушки.category_id, name: 'Трикси Мяч с верёвкой 9 см', purchase_price: 250, sale_price: 390, stock_quantity: 100, production_date: '2025-09-01', expiration_date: '2030-09-01', description: 'Резиновый мяч с верёвкой для аппорта.', composition: 'TPR резина, хлопковая верёвка. Диаметр: 9 см.', bonus_eligible: true, rating: 4.4, status: 'active' }),
      Product.create({ category_id: игрушки.category_id, name: 'Трикси Оленья косточка M', purchase_price: 400, sale_price: 590, stock_quantity: 70, production_date: '2025-01-01', expiration_date: '2028-01-01', description: 'Натуральный олений рог для чистки зубов.', composition: '100% натуральный олений рог. Размер M: 12-15 см.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      
      // Catit
      Product.create({ category_id: игрушки.category_id, name: 'Катит Се��сес 2.0 Лабиринт с мячиком', purchase_price: 1200, sale_price: 1790, stock_quantity: 35, production_date: '2025-11-01', expiration_date: '2030-11-01', description: 'Интерактивный лабиринт для кошек. Три уровня с мячиком.', composition: 'ABS пластик. Размер: 30×30 см.', bonus_eligible: true, rating: 4.8, status: 'active' }),
      Product.create({ category_id: игрушки.category_id, name: 'Катит Лазерная указка для кошек', purchase_price: 350, sale_price: 490, stock_quantity: 90, production_date: '2025-08-01', expiration_date: '2030-08-01', description: 'Лазерная указка для активных игр. 3 режима света.', composition: 'ABS пластик, лазерный диод. Батарейки AAA x2.', bonus_eligible: true, bonus_price: 400, rating: 4.5, status: 'active' }),
      
      // Nylabone
      Product.create({ category_id: игрушки.category_id, name: 'Найлабон Дьюрачив', purchase_price: 550, sale_price: 790, stock_quantity: 45, production_date: '2025-07-01', expiration_date: '2030-07-01', description: 'Сверхпрочная жевательная кость. Вкус бекона. Для собак до 23 кг.', composition: 'Нейлон со вкусом бекона. Длина: 15 см.', bonus_eligible: true, rating: 4.6, status: 'active' }),
      
      // Ruffwear
      Product.create({ category_id: аксессуары.category_id, name: 'Раффвеар Фронт Рейндж жилет L', purchase_price: 2500, sale_price: 3490, stock_quantity: 25, production_date: '2025-05-01', expiration_date: '2030-05-01', description: 'Анатомический жилет для прогулок. 2 точки крепления поводка.', composition: '600D нейлон, EVA пена, алюминий. Размер L: обхват груди 71-91 см.', bonus_eligible: true, bonus_price: 2800, rating: 4.9, status: 'active' }),
      
      // Аксессуары Trixie
      Product.create({ category_id: аксессуары.category_id, name: 'Трикси Лежанка-пещера 60×50', purchase_price: 1400, sale_price: 1990, stock_quantity: 30, production_date: '2025-04-01', expiration_date: '2030-04-01', description: 'Уютная лежанка-пещера. Съёмный чехол, стирается в машинке.', composition: 'Полиуретан, пенополиуретан, плюш. Размер: 60×50×30 см.', bonus_eligible: true, rating: 4.6, status: 'active' }),
      Product.create({ category_id: аксессуары.category_id, name: 'Трикси Кожаный ошейник 50 см', purchase_price: 700, sale_price: 990, stock_quantity: 55, production_date: '2025-06-01', expiration_date: '2032-06-01', description: 'Элегантный натуральный кожаный ошейник. Латунная фурнитура.', composition: 'Натуральная кожа, латунь. Длина: 50 см.', bonus_eligible: true, rating: 4.8, status: 'active' }),
      Product.create({ category_id: аксессуары.category_id, name: 'Трикси Миска двойная на подставке', purchase_price: 500, sale_price: 750, stock_quantity: 70, production_date: '2025-03-01', expiration_date: '2035-03-01', description: 'Двойная миска из нержавеющей стали.', composition: 'Нержавеющая сталь 18/10, металлическая подставка. Объём: 2×0.5 л.', bonus_eligible: true, rating: 4.4, status: 'active' }),
      Product.create({ category_id: аксессуары.category_id, name: 'Трикси Когтеточка с домиком 65 см', purchase_price: 2200, sale_price: 3190, stock_quantity: 20, production_date: '2025-02-01', expiration_date: '2030-02-01', description: 'Когтеточка с сизалевой верёвкой, площадкой и домиком.', composition: 'М��Ф, сизалевая верёвка, плюш. Высота: 65 см.', bonus_eligible: true, rating: 4.5, status: 'active' }),
      Product.create({ category_id: аксессуары.category_id, name: 'Трикси Переноска для кошек 48 см', purchase_price: 1100, sale_price: 1590, stock_quantity: 30, production_date: '2025-04-01', expiration_date: '2030-04-01', description: 'Пластиковая переноска с верхней и боковой дверцей.', composition: 'PP пластик, металлическая решётка. Размер: 48×32×30 см.', bonus_eligible: true, rating: 4.6, status: 'active' }),
      
      // Hagen
      Product.create({ category_id: аксессуары.category_id, name: 'Хаген Нейлоновый намордник M', purchase_price: 350, sale_price: 490, stock_quantity: 50, production_date: '2025-05-01', expiration_date: '2030-05-01', description: 'Мягкий нейлоновый намордник. Не мешает дыханию и питью.', composition: 'Нейлон, пластиковая пряжка. Размер M: обхват морды 18-25 см.', bonus_eligible: true, rating: 4.3, status: 'active' }),
      
      // Дрессировка Kong
      Product.create({ category_id: дрессировка.category_id, name: 'Конг Изи Трит спрей 200 мл', purchase_price: 450, sale_price: 590, stock_quantity: 80, production_date: '2025-08-01', expiration_date: '2027-08-01', description: 'Спрей для дрессировки. Вкус арахисовой пасты.', composition: 'Арахисовая паста, растительные жиры, молочные продукты. Объём: 200 мл.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      
      // Дрессировка Trixie
      Product.create({ category_id: дрессировка.category_id, name: 'Трикси Кликер с ремешком', purchase_price: 150, sale_price: 250, stock_quantity: 120, production_date: '2025-01-01', expiration_date: '2030-01-01', description: 'Классический кликер для положительного подкрепления.', composition: 'ABS пластик, металлическая пластина, нейлоновый ремешок.', bonus_eligible: true, bonus_price: 200, rating: 4.5, status: 'active' }),
      Product.create({ category_id: дрессировка.category_id, name: 'Трикси Флекси классик 5 м', purchase_price: 1200, sale_price: 1690, stock_quantity: 35, production_date: '2025-03-01', expiration_date: '2030-03-01', description: 'Автоматический поводок-рулетка для собак до 25 кг.', composition: 'ABS пластик, нейлоновая лента. Длина: 5 м.', bonus_eligible: true, rating: 4.7, status: 'active' }),
      Product.create({ category_id: дрессировка.category_id, name: 'Трикси Сумка для лакомств с магнитом', purchase_price: 350, sale_price: 490, stock_quantity: 65, production_date: '2025-04-01', expiration_date: '2030-04-01', description: 'Поясная сумка с магнитной застёжкой.', composition: 'Полиэстер, магнит, карабин. Размер: 18×12 см.', bonus_eligible: true, rating: 4.4, status: 'active' }),
      
      // PetSafe
      Product.create({ category_id: дрессировка.category_id, name: 'Петсейф Ультразвуковой свисток', purchase_price: 200, sale_price: 320, stock_quantity: 90, production_date: '2025-02-01', expiration_date: '2030-02-01', description: 'Двухтональный свисток для дрессировки. Частота 22-48 кГц.', composition: 'Латунь, нержавеющая сталь. Регулируемая частота.', bonus_eligible: true, rating: 4.3, status: 'active' }),
      
      // Поводок Trixie
      Product.create({ category_id: дрессировка.category_id, name: 'Трикси Мягкий поводок 2 м', purchase_price: 450, sale_price: 650, stock_quantity: 55, production_date: '2025-05-01', expiration_date: '2030-05-01', description: 'Прочный нейлоновый поводок с мягкой неопреновой ручкой.', composition: 'Нейлон, неопрен, металлический карабин. Длина: 2 м.', bonus_eligible: true, rating: 4.4, status: 'active' }),
      
      // FURminator
      Product.create({ category_id: уход.category_id, name: 'Фурминатор для длинношёрстных кошек', purchase_price: 1200, sale_price: 1690, stock_quantity: 40, production_date: '2025-06-01', expiration_date: '2030-06-01', description: 'Профессиональный фурминатор. Удаляет до 90% выпавшей шерсти.', composition: 'Нержавеющая сталь, TPE пластик. Для шерсти до 5 см.', bonus_eligible: true, rating: 4.8, status: 'active' }),
      
      // Уход Trixie
      Product.create({ category_id: уход.category_id, name: 'Трикси Гребень для подшёрстка', purchase_price: 400, sale_price: 590, stock_quantity: 60, production_date: '2025-07-01', expiration_date: '2030-07-01', description: 'Массажная щётка с антистатическим покрытием.', composition: 'Нержавеющая сталь, пластик, нескользящая ручка.', bonus_eligible: true, rating: 4.5, status: 'active' }),
      Product.create({ category_id: уход.category_id, name: 'Трикси Кусачки для когтей', purchase_price: 300, sale_price: 450, stock_quantity: 70, production_date: '2025-03-01', expiration_date: '2030-03-01', description: 'Кусачки для когтей с нержавеющим лезвием.', composition: 'Нержавеющая сталь, пластик. Для когтей до 8 мм.', bonus_eligible: true, rating: 4.4, status: 'active' }),
      Product.create({ category_id: уход.category_id, name: 'Трикси Шампунь с алоэ 250 мл', purchase_price: 350, sale_price: 490, stock_quantity: 80, production_date: '2025-04-01', expiration_date: '2027-04-01', description: 'Мягкий шампунь с алоэ вера. Без парабенов и SLS.', composition: 'Вода, кокамидопропилбетаин, алоэ вера (2%), пантенол, глицерин. Объём: 250 мл.', bonus_eligible: true, rating: 4.5, status: 'active' }),
      
      // Уход Hagen
      Product.create({ category_id: уход.category_id, name: 'Хаген Зубная паста для собак 70 г', purchase_price: 250, sale_price: 350, stock_quantity: 100, production_date: '2025-05-01', expiration_date: '2027-05-01', description: 'Зубная паста со вкусом курицы. Не требует полоскания.', composition: 'Вода, глицерин, карбонат кальция, вкус курицы, ксантановая камедь.', bonus_eligible: true, bonus_price: 200, rating: 4.3, status: 'active' }),
  
      // Дополнительные товары
      Product.create({ category_id: аксессуары.category_id, name: 'Биоразлагаемые пакеты для уборки 30 шт', purchase_price: 150, sale_price: 250, stock_quantity: 200, production_date: '2025-01-01', expiration_date: '2028-01-01', description: 'Эко-пакеты для уборки за питомцем. 30 штук в рулоне.', composition: 'Биоразлагаемый пластик.', bonus_eligible: true, bonus_price: 150, rating: 4.5, status: 'active' }),
      Product.create({ category_id: аксессуары.category_id, name: 'Наполнитель для клеток 1 кг', purchase_price: 120, sale_price: 190, stock_quantity: 80, production_date: '2025-01-01', expiration_date: '2027-01-01', description: 'Наполнитель для клеток грызунов и птиц. Отлично поглощает запах.', composition: 'Цеолит.', bonus_eligible: true, bonus_price: 100, rating: 4.3, status: 'active' }),
      Product.create({ category_id: уход.category_id, name: 'Влажные салфетки для лап 50 шт', purchase_price: 100, sale_price: 180, stock_quantity: 150, production_date: '2025-01-01', expiration_date: '2027-01-01', description: 'Влажные салфетки для очистки лап после прогулки.', composition: 'Нетканый материал, алоэ вера.', bonus_eligible: true, bonus_price: 100, rating: 4.4, status: 'active' }),
      Product.create({ category_id: уход.category_id, name: 'Лосьон для чистки ушей 100 мл', purchase_price: 180, sale_price: 290, stock_quantity: 60, production_date: '2025-01-01', expiration_date: '2027-01-01', description: 'Мягкий лосьон для чистки ушей собак и кошек.', composition: 'Вода, глицерин, экстракт ромашки.', bonus_eligible: true, bonus_price: 150, rating: 4.6, status: 'active' }),
      Product.create({ category_id: уход.category_id, name: 'Спрей для расчёсывания 200 мл', purchase_price: 200, sale_price: 350, stock_quantity: 50, production_date: '2025-01-01', expiration_date: '2027-01-01', description: 'Спрей для лёгкого расчёсывания. Кондиционирует и увлажняет.', composition: 'Вода, ПДМС, кондиционер.', bonus_eligible: true, bonus_price: 200, rating: 4.5, status: 'active' }),
      Product.create({ category_id: игрушки.category_id, name: 'Мягкая погремушка для котят', purchase_price: 150, sale_price: 250, stock_quantity: 100, production_date: '2025-01-01', expiration_date: '2030-01-01', description: 'Безопасная мягкая игрушка со звуковым элементом.', composition: 'Плюш, пластиковый звуковой модуль.', bonus_eligible: true, bonus_price: 150, rating: 4.6, status: 'active' }),
      Product.create({ category_id: игрушки.category_id, name: 'Туннель для кошек 90 см', purchase_price: 400, sale_price: 650, stock_quantity: 40, production_date: '2025-01-01', expiration_date: '2030-01-01', description: 'Складной туннель для игр и лазания. Кошки обожают!', composition: 'Нейлон, поролон.', bonus_eligible: true, bonus_price: 400, rating: 4.7, status: 'active' }),
      Product.create({ category_id: аксессуары.category_id, name: 'Фонарик-диспенсер для лакомств', purchase_price: 250, sale_price: 450, stock_quantity: 35, production_date: '2025-01-01', expiration_date: '2030-01-01', description: 'LED фонарик со встроенным отсеком для лакомств. Для вечерних прогулок.', composition: 'Пластик, LED.', bonus_eligible: true, bonus_price: 300, rating: 4.4, status: 'active' }),
      Product.create({ category_id: аксессуары.category_id, name: 'Бирка с именем для ошейника', purchase_price: 180, sale_price: 290, stock_quantity: 60, production_date: '2025-01-01', expiration_date: '2035-01-01', description: 'Металлическая бирка с гравировкой контактов хозяина.', composition: 'Нержавеющая сталь.', bonus_eligible: true, bonus_price: 200, rating: 4.8, status: 'active' }),
    ]);

    // Делаем остатки реалистичными: часть позиций с низким запасом
    const lowStockIndexes = [2, 7, 12, 18, 24, 29, 34]
    const mediumStockIndexes = [1, 5, 10, 15, 20, 27, 32]

    for (let i = 0; i < products.length; i++) {
      if (lowStockIndexes.includes(i)) {
        const lowStock = 2 + Math.floor(Math.random() * 7) // 2-8
        await products[i].update({ stock_quantity: lowStock })
      } else if (mediumStockIndexes.includes(i)) {
        const mediumStock = 10 + Math.floor(Math.random() * 15) // 10-24
        await products[i].update({ stock_quantity: mediumStock })
      }
    }

    console.log('✅ Товары: ' + products.length);

    // 5. ProductPhotos - тематические фото по категориям и названиям
    const productPhotoUrls = [
      // Корм для собак
      { match: ['ройал канин макси', 'взрослых собак 15'], url: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400' },
      { match: ['хиллс science plan щенок', 'щенокsmall'], url: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400' },
      { match: ['пурина про план взрослая собака'], url: 'https://images.unsplash.com/photo-1568640347023-a616a30bc3c8?w=400' },
      { match: ['акана херитидж', 'взрослая собака 11'], url: 'https://images.unsplash.com/photo-1586211408933-9e0d0a3de0c8?w=400' },
      { match: ['грандорф ягнёнок'], url: 'https://images.unsplash.com/photo-1625316708582-7c38734be31d?w=400' },
      { match: ['мондже спесиалити'], url: 'https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=400' },
      { match: ['брит премиум взрослая собака'], url: 'https://images.unsplash.com/photo-1567880905822-56f8e06fe630?w=400' },
      { match: ['фармина'], url: 'https://images.unsplash.com/photo-1601758174114-e711c0cbaa69?w=400' },
      // Корм для кошек
      { match: ['ройал канин индор', 'кошек 4 кг'], url: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400' },
      { match: ['хиллс science plan котёнок', 'котёнок курица'], url: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=400' },
      { match: ['пурина про план кошка стерил'], url: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400' },
      { match: ['акана индор для кошек'], url: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400' },
      { match: ['грандорф стерилизованные кошки'], url: 'https://images.unsplash.com/photo-1529778873920-4da4926a72c2?w=400' },
      { match: ['мондже кошка лосось'], url: 'https://images.unsplash.com/photo-1561948955-570b270e7c36?w=400' },
      // Игрушки
      { match: ['конг классик'], url: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=400' },
      { match: ['конг прорезыватель'], url: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400' },
      { match: ['конг вубба'], url: 'https://images.unsplash.com/photo-1544568100-847a948585b9?w=400' },
      { match: ['мяч с верёвкой', 'мяч'], url: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400' },
      { match: ['оленья косточка'], url: 'https://images.unsplash.com/photo-1535930749574-1399327ce78f?w=400' },
      { match: ['катит сенсе', 'лабиринт'], url: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400' },
      { match: ['лазерная указка'], url: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=400' },
      { match: ['найлабон', 'жевательн'], url: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=400' },
      { match: ['погремушк'], url: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400' },
      { match: ['туннель для кошек'], url: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400' },
      // Аксессуары
      { match: ['жилет', 'райндж'], url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400' },
      { match: ['лежан'], url: 'https://images.unsplash.com/photo-1548767796-3fd1c0ac54a1?w=400' },
      { match: ['ошейник'], url: 'https://images.unsplash.com/photo-1601758174114-e711c0cbaa69?w=400' },
      { match: ['миск', 'двойная'], url: 'https://images.unsplash.com/photo-1567880905822-56f8e06fe630?w=400' },
      { match: ['когтеточк'], url: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400' },
      { match: ['переноск'], url: 'https://images.unsplash.com/photo-1544568100-847a948585b9?w=400' },
      { match: ['намордник'], url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400' },
      { match: ['фонарик', 'диспенсер'], url: 'https://images.unsplash.com/photo-1544568100-847a948585b9?w=400' },
      { match: ['бирк', 'бирка'], url: 'https://images.unsplash.com/photo-1601758174114-e711c0cbaa69?w=400' },
      { match: ['пакет'], url: 'https://images.unsplash.com/photo-1586211408933-9e0d0a3de0c8?w=400' },
      // Дрессировка
      { match: ['спрей', 'трит'], url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400' },
      { match: ['кликер'], url: 'https://images.unsplash.com/photo-1535930749574-1399327ce78f?w=400' },
      { match: ['флекси', 'рулетк'], url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400' },
      { match: ['сумка для лакомств'], url: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?w=400' },
      { match: ['свисток'], url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400' },
      { match: ['поводок 2 м', 'мягкий поводок'], url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400' },
      // Уход и гигиена
      { match: ['фурминатор', 'расческ', 'гребень'], url: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=400' },
      { match: ['кусачки для когтей', 'когтерез'], url: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400' },
      { match: ['шампунь'], url: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400' },
      { match: ['зубная паста'], url: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400' },
    ];

    for (const product of products) {
      const lowered = String(product.name || '').toLowerCase();
      const matched = productPhotoUrls.find(entry => entry.match.some(token => lowered.includes(token)));
      const photoUrl = matched ? matched.url : 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400';
      await ProductPhoto.create({ product_id: product.product_id, photo_url: photoUrl, sort_order: 1 });
    }

console.log('✅ Фото товаров добавлены');

    // 6. Animals
    const animalPhotos = {
      'Golden Retriever': 'https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400',
      'British Shorthair': 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400',
      'Budgerigar': 'https://images.unsplash.com/photo-1544923408-75c5cef46f14?w=400',
      'German Shepherd': 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400',
      'Maine Coon': 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400',
      'Cockatiel': 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=400',
      'Siberian Husky': 'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=400',
      'Scottish Fold': 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=400',
      'Yorkshire Terrier': 'https://images.unsplash.com/photo-1517423440428-a5a00ad493e8?w=400',
      'Dwarf Rabbit': 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400',
      'Djungarian Hamster': 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=400',
      'Red-Eared Slider': 'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=400',
      'Akita Inu': 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400',
      'Siamese Cat': 'https://images.unsplash.com/photo-1513245543132-31f507417b26?w=400',
      'Ferret': 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=400',
      'Guinea Pig': 'https://images.unsplash.com/photo-1557166984-b00337652c94?w=400',
      'Chinchilla': 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=400',
      'Chameleon': 'https://images.unsplash.com/photo-1560707665-5a19a7f6d78f?w=400',
      'Canary': 'https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?w=400',
      'Poodle': 'https://images.unsplash.com/photo-1616567214738-426e01011506?w=400',
      'Labrador Retriever': 'https://images.unsplash.com/photo-1579213838058-5a174e54ef4e?w=400',
      'Bengal Cat': 'https://images.unsplash.com/photo-1606214174585-fe31582dc6ee?w=400',
      'Beagle': 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=400',
      'Cockapoo': 'https://images.unsplash.com/photo-1591160690555-5debfba289f0?w=400'
    };

    const animals = await Promise.all([
      Animal.create({ store_id: stores[0].store_id, name: 'Бадди', breed: 'Golden Retriever', age: 2, price: 45000, status: 'продается', description: 'Дружелюбный и игривый мальчик. Привит, приучен к туалету.' }),
      Animal.create({ store_id: stores[0].store_id, name: 'Мурка', breed: 'British Shorthair', age: 1, price: 25000, status: 'продается', description: 'Спокойная и ласковая девочка. Голубой окрас.' }),
      Animal.create({ store_id: stores[1].store_id, name: 'Рикки', breed: 'Budgerigar', age: 0, price: 3500, status: 'продается', description: 'Молодая зелёная попугайчик. Активная, начинает говорить.' }),
      Animal.create({ store_id: stores[2].store_id, name: 'Шарик', breed: 'German Shepherd', age: 3, price: 55000, status: 'продается', description: 'Обученный мальчик, знает базовые команды. Документы РКФ.' }),
      Animal.create({ store_id: stores[3].store_id, name: 'Симба', breed: 'Maine Coon', age: 1, price: 40000, status: 'продается', description: 'Большой и пушистый мальчик. Красный мраморный окрас.' }),
      Animal.create({ store_id: stores[4].store_id, name: 'Кеша', breed: 'Cockatiel', age: 1, price: 5000, status: 'продается', description: 'Поющая попугайчик, жёлто-серый окрас.' }),
      Animal.create({ store_id: stores[0].store_id, name: 'Луна', breed: 'Siberian Husky', age: 1, price: 50000, status: 'продается', description: 'Энергичная девочка с голубыми глазами. Документ РКФ.' }),
      Animal.create({ store_id: stores[1].store_id, name: 'Барсик', breed: 'Scottish Fold', age: 2, price: 30000, status: 'продается', description: 'Спокойный мальчик, серебристый тэбби.' }),
      Animal.create({ store_id: stores[2].store_id, name: 'Рекс', breed: 'Yorkshire Terrier', age: 1, price: 35000, status: 'продается', description: 'Миниатюрный и активный мальчик.' }),
      Animal.create({ store_id: stores[3].store_id, name: 'Нюша', breed: 'Dwarf Rabbit', age: 0, price: 2500, status: 'продается', description: 'Пушистый карликовый кролик. Белый с чёрными пятнами.' }),
      Animal.create({ store_id: stores[4].store_id, name: 'Тимоша', breed: 'Djungarian Hamster', age: 0, price: 500, status: 'продается', description: 'Быстрый маленький хомячок. Серый с тёмной полоской.' }),
      Animal.create({ store_id: stores[5].store_id, name: 'Тортилла', breed: 'Red-Eared Slider', age: 1, price: 1500, status: 'продается', description: 'Активная водная черепаха с аквариумом в комплекте.' }),
      Animal.create({ store_id: stores[0].store_id, name: 'Хатико', breed: 'Akita Inu', age: 2, price: 65000, status: 'продается', description: 'Верный и отважный. Красивая рыжая шерсть.' }),
      Animal.create({ store_id: stores[1].store_id, name: 'Клеопатра', breed: 'Siamese Cat', age: 1, price: 28000, status: 'продается', description: 'Элегантная и разговорчивая. Голубые глаза.' }),
      Animal.create({ store_id: stores[2].store_id, name: 'Флеш', breed: 'Ferret', age: 1, price: 15000, status: 'продается', description: 'Очень активный и игривый хорёк.' }),
      Animal.create({ store_id: stores[3].store_id, name: 'Пиглет', breed: 'Guinea Pig', age: 0, price: 3000, status: 'продается', description: 'Милая трёхцветная морская свинка.' }),
      Animal.create({ store_id: stores[4].store_id, name: 'Дасти', breed: 'Chinchilla', age: 1, price: 12000, status: 'продается', description: 'Мягкая и серая. Любит песочные ванны.' }),
      Animal.create({ store_id: stores[5].store_id, name: 'Паскаль', breed: 'Chameleon', age: 2, price: 20000, status: 'продается', description: 'Вуалевый хамелеон. Здоровый и активный.' }),
      Animal.create({ store_id: stores[0].store_id, name: 'Твити', breed: 'Canary', age: 1, price: 4000, status: 'продается', description: 'Красивая поющая жёлтая канарейка.' }),
      Animal.create({ store_id: stores[1].store_id, name: 'Чарли', breed: 'Poodle', age: 2, price: 45000, status: 'продается', description: 'Умная и элегантная миниатюрная пудель.' }),
      Animal.create({ store_id: stores[2].store_id, name: 'Рокки', breed: 'Labrador Retriever', age: 2, price: 42000, status: 'продается', description: 'Дружелюбный и активный лабрадор. Отличный компаньон для семьи.' }),
      Animal.create({ store_id: stores[3].store_id, name: 'Мия', breed: 'Bengal Cat', age: 1, price: 38000, status: 'продается', description: 'Пятнистая бенгальская кошка с игривым характером.' }),
      Animal.create({ store_id: stores[4].store_id, name: 'Купер', breed: 'Beagle', age: 1, price: 36000, status: 'продается', description: 'Любопытный и добрый щенок бигля.' }),
      Animal.create({ store_id: stores[5].store_id, name: 'Нора', breed: 'Cockapoo', age: 1, price: 47000, status: 'продается', description: 'Мягкая кудрявая шерсть, гипоаллергенная порода.' }),
    ]);

    console.log('✅ Животные: ' + animals.length);

    for (const animal of animals) {
      const photoUrl = animalPhotos[animal.breed] || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400';
      await AnimalPhoto.create({ animal_id: animal.animal_id, photo_url: photoUrl });
    }

    console.log('✅ Фото животных добавлены');

    // 7. ZooPassports - добавим для всех животных
    const vaccinesList = {
      dog: ['Бешенство', 'Комплексная', 'Парвовирус', 'Аденовирус'],
      cat: ['Панлейкопения', 'Калицивироз', 'Герпесвирус'],
      bird: ['Полиомавирус', 'Болезнь Боффила'],
      other: ['Общий осмотр']
    }

    const colors = ['Рыжий', 'Чёрный', 'Белый', 'Серый', 'Триколор', 'Мраморный', 'Серебристый', 'Кремовый', 'Зелёный', 'Жёлто-серый']
    const genders = ['male', 'female']

    const passportNumbers = ['PRZ-2026-04-0001', 'PRZ-2026-04-0002', 'PRZ-2026-04-0003', 'PRZ-2026-04-0004', 'PRZ-2026-04-0005', 'PRZ-2026-04-0006', 'PRZ-2026-04-0007', 'PRZ-2026-04-0008', 'PRZ-2026-04-0009', 'PRZ-2026-04-0010', 'PRZ-2026-04-0011', 'PRZ-2026-04-0012', 'PRZ-2026-04-0013', 'PRZ-2026-04-0014', 'PRZ-2026-04-0015', 'PRZ-2026-04-0016', 'PRZ-2026-04-0017', 'PRZ-2026-04-0018', 'PRZ-2026-04-0019', 'PRZ-2026-04-0020']

    for (let i = 0; i < animals.length; i++) {
      const animal = animals[i]
      const breedLower = (animal.breed || '').toLowerCase()
      
      let vaccines = []
      if (breedLower.includes('retriever') || breedLower.includes('shepherd') || breedLower.includes('husky') || breedLower.includes('akita') || breedLower.includes('labrador') || breedLower.includes('beagle') || breedLower.includes('poodle') || breedLower.includes('yorkshire')) {
        vaccines = ['Бешенство', 'Комплексная', 'Парвовирус', 'Аденовирус']
      } else if (breedLower.includes('cat') || breedLower.includes('shorthair') || breedLower.includes('fold') || breedLower.includes('siamese') || breedLower.includes('bengal') || breedLower.includes('mainecoon')) {
        vaccines = ['Панлейкопения', 'Калицивироз', 'Герпесвирус']
      } else if (breedLower.includes('bird') || breedLower.includes('parrot') || breedLower.includes('canary') || breedLower.includes('cockatiel') || breedLower.includes('budgerigar')) {
        vaccines = ['Полиомавирус', 'Болезнь Боффила']
      } else {
        vaccines = ['Общий осмотр']
      }

      const birthDate = new Date()
      birthDate.setFullYear(birthDate.getFullYear() - Math.floor(Math.random() * 10))
      
      const vaccineDate = new Date()
      vaccineDate.setMonth(vaccineDate.getMonth() - Math.floor(Math.random() * 6))
      const formattedDate = vaccineDate.toISOString().split('T')[0]

      const formattedVaccines = vaccines.map(v => `${v} (${formattedDate})`)

      const parasitesTreatments = [
        'Дегельминтизация',
        'Обработка от блох',
        'Обработка от клещей'
      ]
      const parasites = parasitesTreatments.map(p => `${p} (${formattedDate})`)

      const microchipNum = 'ID' + Math.floor(1000000000000 + Math.random() * 9000000000000)

      const speciesMap2 = { 'Golden Retriever': 'Собака', 'German Shepherd': 'Собака', 'Siberian Husky': 'Собака', 'Akita Inu': 'Собака', 'Yorkshire Terrier': 'Собака', 'Labrador Retriever': 'Собака', 'Poodle': 'Собака', 'Beagle': 'Собака', 'Cockapoo': 'Собака', 'British Shorthair': 'Кошка', 'Maine Coon': 'Кошка', 'Scottish Fold': 'Кошка', 'Siamese Cat': 'Кошка', 'Bengal Cat': 'Кошка', 'Budgerigar': 'Птица', 'Cockatiel': 'Птица', 'Canary': 'Птица', 'Dwarf Rabbit': 'Кролик', 'Djungarian Hamster': 'Грызун', 'Red-Eared Slider': 'Рептилия', 'Ferret': 'Хорёк', 'Guinea Pig': 'Грызун', 'Chinchilla': 'Грызун', 'Chameleon': 'Рептилия' }
      const weightMap2 = { 'Golden Retriever': 32, 'German Shepherd': 35, 'Siberian Husky': 25, 'Akita Inu': 38, 'Yorkshire Terrier': 3.2, 'Labrador Retriever': 30, 'Poodle': 8, 'Beagle': 12, 'Cockapoo': 6, 'British Shorthair': 5.5, 'Maine Coon': 8, 'Scottish Fold': 4.5, 'Siamese Cat': 4, 'Bengal Cat': 5, 'Budgerigar': 0.035, 'Cockatiel': 0.09, 'Canary': 0.02, 'Dwarf Rabbit': 1.5, 'Djungarian Hamster': 0.04, 'Red-Eared Slider': 0.8, 'Ferret': 1.2, 'Guinea Pig': 0.9, 'Chinchilla': 0.5, 'Chameleon': 0.15 }
      const species2 = speciesMap2[animal.breed] || 'Другое'
      const weight2 = weightMap2[animal.breed] || 1
      const isDog2 = species2 === 'Собака'
      const isCat2 = species2 === 'Кошка'
      const bloodTypeMap2 = { 'Собака': ['DEA 1.1+', 'DEA 1.1-'], 'Кошка': ['A', 'B', 'AB'] }
      const bt2 = bloodTypeMap2[species2] || ['—']
      const ownerNames2 = ['Иванов И.И.', 'Петрова А.С.', 'Сидоров А.П.', 'Козлова М.И.', 'Смирнова Е.В.', 'Волков Д.А.']
      const ownerPhones2 = ['+7(495)111-22-33', '+7(495)222-33-44', '+7(495)333-44-55', '+7(495)444-55-66', '+7(495)555-66-77', '+7(495)666-77-88']
      const ownerAddr2 = ['г.Москва, ул.Тверская, д.10, кв.5', 'г.Москва, ул.Арбат, д.25, кв.12', 'г.Москва, пр.Мира, д.40, кв.8', 'г.Подольск, ул.Ленина, д.15, кв.3', 'г.Москва, Кутузовский пр-т, д.30, кв.22', 'г.Москва, ул.Щёлковская, д.8, кв.17']
      const vetDocs = [{ n: 'Ветклиника "Призма"', p: '+7(495)123-45-67', d: 'Др.Соколова Е.В.' }, { n: 'Ветцентр "Здоровый питомец"', p: '+7(495)234-56-78', d: 'Др.Кузнецов А.И.' }, { n: 'Ветклиника "ВетМастер"', p: '+7(495)345-67-89', d: 'Др.Белова О.Н.' }]
      const vet2 = vetDocs[Math.floor(Math.random() * vetDocs.length)]
      const oi2 = Math.floor(Math.random() * ownerNames2.length)
      const microchipDate2 = new Date(birthDate)
      microchipDate2.setMonth(microchipDate2.getMonth() + 3)
      const regDate2 = new Date(birthDate)
      regDate2.setMonth(regDate2.getMonth() + 1)
      const lastVet2 = new Date(); lastVet2.setMonth(lastVet2.getMonth() - Math.floor(Math.random() * 4 + 1))
      const nextVet2 = new Date(); nextVet2.setMonth(nextVet2.getMonth() + Math.floor(Math.random() * 6 + 1))
      const allergiesArr = isDog2 || isCat2 ? ['Не выявлено', 'Пищевая аллергия (курица)', 'Аллергия на блох', 'Атопический дерматит'] : ['Не выявлено']
      const chronicArr = isDog2 ? ['Здоров', 'Дисплазия ТБС', 'Ожирение'] : isCat2 ? ['Здоров', 'МКБ', 'Гингивит'] : ['Здоров']
      const notesArr = ['Рекомендуется ежегодная вакцинация и осмотр.', 'Необходимо следить за весом.', 'Рекомендуются регулярные прогулки.', 'Требуется спец. диета.', 'Рекомендуется груминг каждые 2 месяца.', 'Склонность к линьке.']
      await ZooPassport.create({
        animal_id: animal.animal_id,
        passport_number: passportNumbers[i],
        species: species2,
        breed: animal.breed,
        color: colors[Math.floor(Math.random() * colors.length)],
        gender: genders[Math.floor(Math.random() * genders.length)],
        birth_date: birthDate.toISOString().split('T')[0],
        weight: weight2,
        sterilized: Math.random() > 0.4,
        blood_type: bt2[Math.floor(Math.random() * bt2.length)],
        allergies: allergiesArr[Math.floor(Math.random() * allergiesArr.length)],
        chronic_conditions: chronicArr[Math.floor(Math.random() * chronicArr.length)],
        registration_date: regDate2.toISOString().split('T')[0],
        owner_full_name: ownerNames2[oi2],
        owner_phone: ownerPhones2[oi2],
        owner_address: ownerAddr2[oi2],
        microchip_number: microchipNum,
        microchip_date: microchipDate2.toISOString().split('T')[0],
        vet_clinic: vet2.n,
        vet_phone: vet2.p,
        vet_doctor: vet2.d,
        last_vet_visit: lastVet2.toISOString().split('T')[0],
        next_vet_visit: nextVet2.toISOString().split('T')[0],
        vaccines: JSON.stringify(formattedVaccines),
        parasites_treatments: JSON.stringify(parasites),
        notes: notesArr[Math.floor(Math.random() * notesArr.length)]
      })
    }

    console.log('✅ Зоопаспорта');

    // 8. Services
    await Promise.all([
      Service.create({ user_id: merch.user_id, name: 'Груминг', description: 'Стрижка, купание, чистка ушей и когтей.', price: 2500, photo_url: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=400' }),
      Service.create({ user_id: merch.user_id, name: 'Дрессировка', description: 'Индивидуальные занятия с кинологом.', price: 1500, photo_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400' }),
      Service.create({ user_id: merch.user_id, name: 'Ветеринар', description: 'Осмотр, консультация, лечение.', price: 1200, photo_url: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=400' }),
      Service.create({ user_id: merch.user_id, name: 'Передержка', description: 'Временное содержание с кормлением.', price: 1000, photo_url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400' }),
    ]);

    console.log('✅ Услуги: 4');

    // 9. Promotions - dynamic dates
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const inTwoWeeks = new Date(today);
    inTwoWeeks.setDate(inTwoWeeks.getDate() + 14);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);

    const minEndDate = new Date('2026-04-18T00:00:00');
    await Promise.all([
      Promotion.create({ category_id: корм.category_id, name: 'Весенняя распродажа корма', discount_percent: 20, start_date: today.toISOString().split('T')[0], end_date: new Date(Math.max(nextMonth.getTime(), minEndDate.getTime())).toISOString().split('T')[0] }),
      Promotion.create({ category_id: аксессуары.category_id, name: 'Скидка на аксессуары', discount_percent: 15, start_date: today.toISOString().split('T')[0], end_date: new Date(Math.max(inTwoWeeks.getTime(), minEndDate.getTime())).toISOString().split('T')[0] }),
      Promotion.create({ category_id: игрушки.category_id, name: 'Игрушки со скидкой', discount_percent: 25, start_date: nextWeek.toISOString().split('T')[0], end_date: new Date(Math.max(nextMonth.getTime(), minEndDate.getTime())).toISOString().split('T')[0] }),
      Promotion.create({ category_id: уход.category_id, name: 'Уход за питомцами -10%', discount_percent: 10, start_date: lastWeek.toISOString().split('T')[0], end_date: minEndDate.toISOString().split('T')[0] }),
    ]);

    console.log('✅ Акции: 4');

    // 10. Weekly
    await Promise.all(products.slice(0, 6).map(p => WeeklyProduct.create({ product_id: p.product_id, week_start_date: '2026-04-06' })));
    const services = await Service.findAll();
    await Promise.all(services.map(s => WeeklyService.create({ service_id: s.service_id, week_start_date: '2026-04-06' })));

    console.log('✅ Товары/услуги недели');

    // 11. Reviews - добавим отзывы для всех товаров
    const reviewTexts = {
      5: ['Отличный товар! Рекомендую всем.', 'Очень доволен покупкой. Качество на высоте.', 'Лучший в своём классе!', 'Покупаю уже не первый раз - всегда доволен.', 'Идеально для моего питомца.'],
      4: ['Хороший товар, соответствует описанию.', 'Нормальное соотношение цена-качество.', 'Всё понравилось, советую.', 'Качественный товар, рекомендую.', 'Довольна покупкой, всё как описано.'],
      3: ['Нормальный товар, ничего особенного.', 'Среднее качество, за эту цену нормально.', 'Обычный товар, не разочаровал, но и не впечатлил.', 'Всё ок, но есть нюансы.', 'Приемлемо для повседневного использования.']
    }

    const usersList = [client, user2, user3, user4, user5]

    for (let i = 0; i < products.length; i++) {
      const product = products[i]
      const numReviews = Math.floor(Math.random() * 3) + 1
      
      for (let j = 0; j < numReviews; j++) {
        const rating = Math.floor(Math.random() * 3) + 3
        const texts = reviewTexts[rating]
        const text = texts[Math.floor(Math.random() * texts.length)]
        const randomUser = usersList[Math.floor(Math.random() * usersList.length)]
        
        await Review.create({
          user_id: randomUser.user_id,
          product_id: product.product_id,
          rating: rating,
          text: text
        })
      }
    }

    // Пересчёт рейтингов
    for (const product of products) {
      const reviews = await Review.findAll({ where: { product_id: product.product_id } });
      if (reviews.length > 0) {
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        await Product.update({ rating: Math.round(avgRating * 10) / 10 }, { where: { product_id: product.product_id } });
      }
    }

    console.log('✅ Отзывы: ' + (await Review.count()));
    console.log('🎉 База данных наполнена!');
    console.log('📊 Итого:');
    console.log('   Пользователей: 8');
    console.log('   Товаров: ' + products.length);
    console.log('   Животных: ' + animals.length);
    console.log('   Магазинов: 6');
    console.log('   Отзывов: ' + (await Review.count()));
  } catch (error) {
    console.error('❌ Ошибка:', error);
  }
}

module.exports = { seedDatabase };
