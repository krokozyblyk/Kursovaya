/**
 * Migrate legacy SQLite DB into Postgres (Sequelize models).
 *
 * Usage:
 *   node scripts/migrate-sqlite-to-postgres.js "C:\\path\\to\\zoo_magazin.sqlite"
 *
 * Notes:
 * - Requires legacy sqlite file (from old version).
 * - Writes into the currently configured DB (.env / config/database.js).
 * - Upserts by primary key to preserve ids and relations.
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
require('dotenv').config();

const models = require('../models');

const SQLITE_DEFAULT = path.join(__dirname, '..', 'config', 'zoo_magazin.sqlite');

const sqlitePath = process.argv[2] || process.env.SQLITE_PATH || SQLITE_DEFAULT;

const TABLES_IN_ORDER = [
  // Reference/core
  { name: 'users', model: 'User', pk: 'user_id' },
  { name: 'categories', model: 'Category', pk: 'category_id' },
  { name: 'stores', model: 'Store', pk: 'store_id' },

  // Catalog
  { name: 'services', model: 'Service', pk: 'service_id' },
  { name: 'products', model: 'Product', pk: 'product_id' },
  { name: 'product_photos', model: 'ProductPhoto', pk: 'photo_id' },
  { name: 'promotions', model: 'Promotion', pk: 'promotion_id' },
  { name: 'weekly_products', model: 'WeeklyProduct', pk: 'weekly_id' },
  { name: 'weekly_services', model: 'WeeklyService', pk: 'weekly_service_id' },

  // Animals
  { name: 'animals', model: 'Animal', pk: 'animal_id' },
  { name: 'animal_photos', model: 'AnimalPhoto', pk: 'animal_photo_id' },
  { name: 'zoo_passports', model: 'ZooPassport', pk: 'passport_id' },

  // User data
  { name: 'cart', model: 'Cart', pk: 'cart_id' },
  { name: 'favorites', model: 'Favorite', pk: 'favorite_id' },
  { name: 'reviews', model: 'Review', pk: 'review_id' },
  { name: 'notifications', model: 'Notification', pk: 'notification_id' },

  // Orders
  { name: 'orders', model: 'Order', pk: 'order_id' },
  { name: 'order_items', model: 'OrderItem', pk: 'order_item_id' },
  { name: 'bonus_transactions', model: 'BonusTransaction', pk: 'transaction_id' },

  // Bookings/reservations
  { name: 'service_bookings', model: 'ServiceBooking', pk: 'booking_id' },
  { name: 'animal_reservations', model: 'AnimalReservation', pk: 'reservation_id' },
];

function getPkAttributes(model, pk) {
  const attrs = Object.keys(model.rawAttributes || {});
  if (!attrs.includes(pk)) {
    throw new Error(`Model ${model.name} does not have PK attr "${pk}". Has: ${attrs.join(', ')}`);
  }
  // Use all attrs that exist in the model; sqlite rows may include extra cols.
  return attrs;
}

async function upsertRows({ db, table, model, pk }) {
  const m = models[model];
  if (!m) throw new Error(`Unknown model "${model}"`);

  // Skip if sqlite table missing
  const has = db
    .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`)
    .get(table);
  if (!has) {
    console.log(`- skip (missing table): ${table}`);
    return { table, count: 0, skipped: true };
  }

  const rows = db.prepare(`SELECT * FROM ${table}`).all();
  if (rows.length === 0) {
    console.log(`- ${table}: 0`);
    return { table, count: 0 };
  }

  const attrs = getPkAttributes(m, pk);
  const normalized = rows.map((r) => {
    const out = {};
    for (const a of attrs) {
      if (Object.prototype.hasOwnProperty.call(r, a)) out[a] = r[a];
    }
    return out;
  });

  // For upsert: update everything except PK
  const updateOnDuplicate = attrs.filter((a) => a !== pk);

  // chunk to avoid huge queries
  const CHUNK = 500;
  for (let i = 0; i < normalized.length; i += CHUNK) {
    const chunk = normalized.slice(i, i + CHUNK);
    await m.bulkCreate(chunk, {
      updateOnDuplicate,
    });
  }

  console.log(`- ${table}: ${rows.length}`);
  return { table, count: rows.length };
}

async function main() {
  if (!fs.existsSync(sqlitePath)) {
    console.error(`SQLite file not found: ${sqlitePath}`);
    console.error('Put your old SQLite DB file somewhere and pass the path as an argument.');
    process.exit(2);
  }

  console.log(`SQLite: ${sqlitePath}`);
  console.log(`Target dialect: ${models.sequelize.getDialect()}`);

  if (models.sequelize.getDialect() !== 'postgres') {
    console.error('Refusing to run: target DB is not postgres. Check DB_DIALECT in .env');
    process.exit(3);
  }

  const db = new Database(sqlitePath, { readonly: true });

  try {
    await models.sequelize.authenticate();
    // Ensure tables exist
    await models.sequelize.sync({ alter: false });

    for (const t of TABLES_IN_ORDER) {
      // eslint-disable-next-line no-await-in-loop
      await upsertRows({ db, table: t.name, model: t.model, pk: t.pk });
    }

    console.log('Done.');
  } finally {
    try {
      db.close();
    } catch {}
    await models.sequelize.close().catch(() => {});
  }
}

if (require.main === module) {
  main().catch((e) => {
    console.error('Migration failed:', e);
    process.exit(1);
  });
}

