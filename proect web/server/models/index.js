const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcrypt');

// 1. Users
const User = sequelize.define('User', {
  user_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  last_name: { type: DataTypes.STRING(50) },
  first_name: { type: DataTypes.STRING(50) },
  middle_name: { type: DataTypes.STRING(50) },
  email: { type: DataTypes.STRING(100), unique: true, allowNull: false },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  city: { type: DataTypes.STRING(50) },
  role: { type: DataTypes.STRING(20), defaultValue: 'client' },
  avatar_url: { type: DataTypes.STRING(255) },
  bonus_balance: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'users' });

User.prototype.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password_hash);
};

// 2. Categories
const Category = sequelize.define('Category', {
  category_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  parent_category_id: { type: DataTypes.INTEGER, references: { model: 'categories', key: 'category_id' } },
  name: { type: DataTypes.STRING(50), allowNull: false }
}, { tableName: 'categories' });

// 3. Stores
const Store = sequelize.define('Store', {
  store_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100) },
  address: { type: DataTypes.STRING(255) },
  latitude: { type: DataTypes.DECIMAL(10, 7), get() { return Number(this.getDataValue('latitude')) || null } },
  longitude: { type: DataTypes.DECIMAL(10, 7), get() { return Number(this.getDataValue('longitude')) || null } },
  rating: { type: DataTypes.DECIMAL(2, 1), get() { return Number(this.getDataValue('rating')) || 0 } },
  working_hours: { type: DataTypes.STRING(100) }
}, { tableName: 'stores' });

// 4. Animals
const Animal = sequelize.define('Animal', {
  animal_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  store_id: { type: DataTypes.INTEGER, references: { model: 'stores', key: 'store_id' } },
  name: { type: DataTypes.STRING(100) },
  breed: { type: DataTypes.STRING(100) },
  age: { type: DataTypes.INTEGER },
  age_months: { type: DataTypes.INTEGER },
  price: { type: DataTypes.DECIMAL(10, 2), get() { return Number(this.getDataValue('price')) || 0 } },
  status: { type: DataTypes.STRING(20) }, // продается/зарезервирован/продан
  description: { type: DataTypes.TEXT },
  reserved_by: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' }, allowNull: true }
}, { tableName: 'animals' });

// 5. ZooPassports
const ZooPassport = sequelize.define('ZooPassport', {
  passport_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  animal_id: { type: DataTypes.INTEGER, references: { model: 'animals', key: 'animal_id' } },
  passport_number: { type: DataTypes.STRING(50) },
  species: { type: DataTypes.STRING(100) }, // вид (собака, кошка, попугай и т.д.)
  breed: { type: DataTypes.STRING(100) }, // порода
  color: { type: DataTypes.STRING(100) }, // окрас
  gender: { type: DataTypes.STRING(20) }, // пол
  birth_date: { type: DataTypes.DATEONLY }, // дата рождения
  weight: { type: DataTypes.DECIMAL(6, 2) }, // вес (кг)
  sterilized: { type: DataTypes.BOOLEAN, defaultValue: false }, // стерилизовано/кастрировано
  blood_type: { type: DataTypes.STRING(20) }, // группа крови
  allergies: { type: DataTypes.STRING(500) }, // аллергии
  chronic_conditions: { type: DataTypes.STRING(500) }, // хронические заболевания
  registration_date: { type: DataTypes.DATEONLY }, // дата регистрации паспорта
  owner_full_name: { type: DataTypes.STRING(200) }, // ФИО владельца
  owner_phone: { type: DataTypes.STRING(20) }, // телефон владельца
  owner_address: { type: DataTypes.STRING(300) }, // адрес владельца
  vaccines: { type: DataTypes.STRING(1000) }, // JSON array of vaccines
  parasites_treatments: { type: DataTypes.STRING(1000) }, // JSON array of treatments
  microchip_number: { type: DataTypes.STRING(50) }, // номер чипа
  microchip_date: { type: DataTypes.DATEONLY }, // дата чипирования
  vet_clinic: { type: DataTypes.STRING(200) }, // ветеринарная клиника
  vet_phone: { type: DataTypes.STRING(20) }, // телефон ветеринара
  vet_doctor: { type: DataTypes.STRING(200) }, // ФИО ветеринара
  last_vet_visit: { type: DataTypes.DATEONLY }, // дата последнего визита к ветеринару
  next_vet_visit: { type: DataTypes.DATEONLY }, // дата следующего визита
  notes: { type: DataTypes.TEXT } // дополнительные заметки
}, { tableName: 'zoo_passports' });

// 6. AnimalPhotos
const AnimalPhoto = sequelize.define('AnimalPhoto', {
  animal_photo_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  animal_id: { type: DataTypes.INTEGER, references: { model: 'animals', key: 'animal_id' } },
  photo_url: { type: DataTypes.STRING(255) }
}, { tableName: 'animal_photos' });

// 7. Services
const Service = sequelize.define('Service', {
  service_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  name: { type: DataTypes.STRING(100) },
  description: { type: DataTypes.TEXT },
  price: { type: DataTypes.DECIMAL(10, 2), get() { return Number(this.getDataValue('price')) || 0 } },
  photo_url: { type: DataTypes.STRING(255) }
}, { tableName: 'services' });

// 8. Products
const Product = sequelize.define('Product', {
  product_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  category_id: { type: DataTypes.INTEGER, references: { model: 'categories', key: 'category_id' } },
  name: { type: DataTypes.STRING(200), allowNull: false },
  purchase_price: { type: DataTypes.DECIMAL(10, 2), get() { return Number(this.getDataValue('purchase_price')) || 0 } },
  sale_price: { type: DataTypes.DECIMAL(10, 2), get() { return Number(this.getDataValue('sale_price')) || 0 } },
  stock_quantity: { type: DataTypes.INTEGER },
  production_date: { type: DataTypes.DATEONLY },
  expiration_date: { type: DataTypes.DATEONLY },
  description: { type: DataTypes.TEXT },
  composition: { type: DataTypes.TEXT },
  bonus_eligible: { type: DataTypes.BOOLEAN, defaultValue: true },
  bonus_price: { type: DataTypes.INTEGER },
  rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 0, get() { return Number(this.getDataValue('rating')) || 0 } },
  status: { type: DataTypes.STRING(20), defaultValue: 'active' } // active/hidden/deleted
}, { tableName: 'products' });

// 9. ProductPhotos
const ProductPhoto = sequelize.define('ProductPhoto', {
  photo_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  product_id: { type: DataTypes.INTEGER, references: { model: 'products', key: 'product_id' } },
  photo_url: { type: DataTypes.STRING(255) },
  sort_order: { type: DataTypes.INTEGER }
}, { tableName: 'product_photos' });

// 10. Promotions
const Promotion = sequelize.define('Promotion', {
  promotion_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  category_id: { type: DataTypes.INTEGER, references: { model: 'categories', key: 'category_id' } },
  product_id: { type: DataTypes.INTEGER, references: { model: 'products', key: 'product_id' } },
  name: { type: DataTypes.STRING(100) },
  discount_percent: { type: DataTypes.INTEGER },
  start_date: { type: DataTypes.DATEONLY },
  end_date: { type: DataTypes.DATEONLY }
}, { tableName: 'promotions' });

// 11. WeeklyProducts
const WeeklyProduct = sequelize.define('WeeklyProduct', {
  weekly_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  product_id: { type: DataTypes.INTEGER, references: { model: 'products', key: 'product_id' } },
  week_start_date: { type: DataTypes.DATEONLY }
}, { tableName: 'weekly_products' });

// Weekly Services
const WeeklyService = sequelize.define('WeeklyService', {
  weekly_service_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  service_id: { type: DataTypes.INTEGER, references: { model: 'services', key: 'service_id' } },
  week_start_date: { type: DataTypes.DATEONLY }
}, { tableName: 'weekly_services' });

// 12. Cart
const Cart = sequelize.define('Cart', {
  cart_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  product_id: { type: DataTypes.INTEGER, references: { model: 'products', key: 'product_id' } },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
  use_bonus: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'cart' });

// 13. Favorite
const Favorite = sequelize.define('Favorite', {
  favorite_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  product_id: { type: DataTypes.INTEGER, references: { model: 'products', key: 'product_id' } },
  added_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'favorites' });

// 14. Reviews
const Review = sequelize.define('Review', {
  review_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  product_id: { type: DataTypes.INTEGER, references: { model: 'products', key: 'product_id' } },
  rating: { type: DataTypes.INTEGER, validate: { min: 1, max: 5 } },
  text: { type: DataTypes.TEXT }
}, { tableName: 'reviews' });

// 15. Notifications
const Notification = sequelize.define('Notification', {
  notification_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  type: { type: DataTypes.STRING(50) }, // promotion/new_product/order_status
  title: { type: DataTypes.STRING(200) },
  body: { type: DataTypes.TEXT },
  is_read: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'notifications' });

// 16. Orders
const Order = sequelize.define('Order', {
  order_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  store_id: { type: DataTypes.INTEGER, references: { model: 'stores', key: 'store_id' } },
  order_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  status: { type: DataTypes.STRING(20) }, // оформлен/выдан
  total_amount: { type: DataTypes.DECIMAL(10, 2), get() { return Number(this.getDataValue('total_amount')) || 0 } },
  total_without_discount: { type: DataTypes.DECIMAL(10, 2), get() { return Number(this.getDataValue('total_without_discount')) || 0 } },
  bonus_used: { type: DataTypes.INTEGER, defaultValue: 0 },
  bonus_earned: { type: DataTypes.INTEGER, defaultValue: 0 },
  delivery_date: { type: DataTypes.DATEONLY },
  delivery_time: { type: DataTypes.STRING(20) },
  payment_method: { type: DataTypes.STRING(20) }, // cash/card
  customer_name: { type: DataTypes.STRING(100) },
  customer_email: { type: DataTypes.STRING(100) }
}, { tableName: 'orders' });

// 17. OrderItems
const OrderItem = sequelize.define('OrderItem', {
  order_item_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  order_id: { type: DataTypes.INTEGER, references: { model: 'orders', key: 'order_id' } },
  product_id: { type: DataTypes.INTEGER, references: { model: 'products', key: 'product_id' } },
  quantity: { type: DataTypes.INTEGER },
  price_at_time: { type: DataTypes.DECIMAL(10, 2), get() { return Number(this.getDataValue('price_at_time')) || 0 } },
  use_bonus: { type: DataTypes.BOOLEAN, defaultValue: false },
  bonus_price_at_time: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'order_items' });

// 18. BonusTransactions
const BonusTransaction = sequelize.define('BonusTransaction', {
  transaction_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  order_id: { type: DataTypes.INTEGER, references: { model: 'orders', key: 'order_id' } },
  amount: { type: DataTypes.INTEGER },
  description: { type: DataTypes.STRING(255) }
}, { tableName: 'bonus_transactions' });

// 19. ServiceBookings
const ServiceBooking = sequelize.define('ServiceBooking', {
  booking_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  service_id: { type: DataTypes.INTEGER, references: { model: 'services', key: 'service_id' } },
  store_id: { type: DataTypes.INTEGER, references: { model: 'stores', key: 'store_id' } },
  booking_date: { type: DataTypes.DATEONLY },
  time_slot: { type: DataTypes.STRING(20) }, // 09:00-12:00, 13:00-16:00, 17:00-19:00
  phone: { type: DataTypes.STRING(20) },
  notes: { type: DataTypes.TEXT },
  status: { type: DataTypes.STRING(20), defaultValue: 'confirmed' } // confirmed/cancelled/completed
}, { tableName: 'service_bookings' });

// 20. AnimalReservations
const AnimalReservation = sequelize.define('AnimalReservation', {
  reservation_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, references: { model: 'users', key: 'user_id' } },
  animal_id: { type: DataTypes.INTEGER, references: { model: 'animals', key: 'animal_id' } },
  reserved_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  status: { type: DataTypes.STRING(20), defaultValue: 'active' } // active/cancelled/completed
}, { tableName: 'animal_reservations' });

// Associations
Category.hasMany(Category, { as: 'children', foreignKey: 'parent_category_id' });
Category.belongsTo(Category, { as: 'parent', foreignKey: 'parent_category_id' });

Store.hasMany(Animal, { foreignKey: 'store_id' });
Animal.belongsTo(Store, { foreignKey: 'store_id' });

Animal.belongsTo(User, { as: 'reservedByUser', foreignKey: 'reserved_by' });

Animal.hasOne(ZooPassport, { foreignKey: 'animal_id' });
ZooPassport.belongsTo(Animal, { foreignKey: 'animal_id' });

Animal.hasMany(AnimalPhoto, { foreignKey: 'animal_id' });
AnimalPhoto.belongsTo(Animal, { foreignKey: 'animal_id' });

Category.hasMany(Product, { foreignKey: 'category_id' });
Product.belongsTo(Category, { foreignKey: 'category_id' });

Product.hasMany(ProductPhoto, { foreignKey: 'product_id' });
ProductPhoto.belongsTo(Product, { foreignKey: 'product_id' });

Category.hasMany(Promotion, { foreignKey: 'category_id' });
Product.hasMany(Promotion, { foreignKey: 'product_id' });
Promotion.belongsTo(Category, { foreignKey: 'category_id' });
Promotion.belongsTo(Product, { foreignKey: 'product_id' });

Product.hasMany(WeeklyProduct, { foreignKey: 'product_id' });
WeeklyProduct.belongsTo(Product, { foreignKey: 'product_id' });

Service.hasMany(WeeklyService, { foreignKey: 'service_id' });
WeeklyService.belongsTo(Service, { foreignKey: 'service_id' });

User.hasMany(Cart, { foreignKey: 'user_id' });
Cart.belongsTo(User, { foreignKey: 'user_id' });
Product.hasMany(Cart, { foreignKey: 'product_id' });
Cart.belongsTo(Product, { foreignKey: 'product_id' });

User.hasMany(Favorite, { foreignKey: 'user_id' });
Favorite.belongsTo(User, { foreignKey: 'user_id' });
Product.hasMany(Favorite, { foreignKey: 'product_id' });
Favorite.belongsTo(Product, { foreignKey: 'product_id' });

User.hasMany(Review, { foreignKey: 'user_id' });
Product.hasMany(Review, { foreignKey: 'product_id' });
Animal.hasMany(Review, { foreignKey: 'animal_id' });
Service.hasMany(Review, { foreignKey: 'service_id' });
Review.belongsTo(User, { foreignKey: 'user_id' });
Review.belongsTo(Product, { foreignKey: 'product_id' });
Review.belongsTo(Animal, { foreignKey: 'animal_id' });
Review.belongsTo(Service, { foreignKey: 'service_id' });

User.hasMany(Notification, { foreignKey: 'user_id' });
Notification.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });
Store.hasMany(Order, { foreignKey: 'store_id' });
Order.belongsTo(Store, { foreignKey: 'store_id' });

Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });
Product.hasMany(OrderItem, { foreignKey: 'product_id' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id' });

User.hasMany(BonusTransaction, { foreignKey: 'user_id' });
BonusTransaction.belongsTo(User, { foreignKey: 'user_id' });
Order.hasMany(BonusTransaction, { foreignKey: 'order_id' });
BonusTransaction.belongsTo(Order, { foreignKey: 'order_id' });

User.hasMany(Service, { foreignKey: 'user_id' });
Service.belongsTo(User, { foreignKey: 'user_id' });

// ServiceBooking associations
User.hasMany(ServiceBooking, { foreignKey: 'user_id' });
ServiceBooking.belongsTo(User, { foreignKey: 'user_id' });
Service.hasMany(ServiceBooking, { foreignKey: 'service_id' });
ServiceBooking.belongsTo(Service, { foreignKey: 'service_id' });
Store.hasMany(ServiceBooking, { foreignKey: 'store_id' });
ServiceBooking.belongsTo(Store, { foreignKey: 'store_id' });

// AnimalReservation associations
User.hasMany(AnimalReservation, { foreignKey: 'user_id' });
AnimalReservation.belongsTo(User, { foreignKey: 'user_id' });
Animal.hasMany(AnimalReservation, { foreignKey: 'animal_id' });
AnimalReservation.belongsTo(Animal, { foreignKey: 'animal_id' });

module.exports = {
  sequelize,
  User,
  Category,
  Store,
  Animal,
  ZooPassport,
  AnimalPhoto,
  Service,
  Product,
  ProductPhoto,
  Promotion,
  WeeklyProduct,
  WeeklyService,
  Cart,
  Favorite,
  Review,
  Notification,
  Order,
  OrderItem,
  BonusTransaction,
  ServiceBooking,
  AnimalReservation
};
