const { sequelize, Service } = require('../models');

const servicePhotos = {
  'Груминг': 'https://images.pexels.com/photos/6816856/pexels-photo-6816856.jpeg?w=900',
  'Дрессировка': 'https://images.pexels.com/photos/8434728/pexels-photo-8434728.jpeg?w=900',
  'Ветеринар': 'https://images.pexels.com/photos/6235233/pexels-photo-6235233.jpeg?w=900',
  'Передержка': 'https://images.pexels.com/photos/6568956/pexels-photo-6568956.jpeg?w=900'
};

async function run() {
  await sequelize.authenticate();
  const services = await Service.findAll();

  let updated = 0;
  for (const service of services) {
    const fallback = servicePhotos[service.name] || 'https://images.pexels.com/photos/5731866/pexels-photo-5731866.jpeg?w=900';
    service.photo_url = fallback;
    await service.save();
    updated += 1;
  }

  console.log(`Service photos updated: ${updated}`);
  await sequelize.close();
}

run().catch(async (e) => {
  console.error(e);
  try {
    await sequelize.close();
  } catch (_) {}
  process.exit(1);
});
