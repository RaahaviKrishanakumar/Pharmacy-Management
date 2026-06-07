const mongoose = require('mongoose');

async function listAll() {
  const MONGO_URI = 'mongodb://localhost:27017/';
  try {
    await mongoose.connect(MONGO_URI);
    const admin = mongoose.connection.db.admin();
    const dbs = await admin.listDatabases();
    console.log('Databases:');
    for (const db of dbs.databases) {
      console.log(` - ${db.name}`);
      const connection = mongoose.createConnection(`mongodb://localhost:27017/${db.name}`);
      await new Promise(resolve => connection.once('open', resolve));
      const collections = await connection.db.listCollections().toArray();
      for (const col of collections) {
        const count = await connection.db.collection(col.name).countDocuments();
        console.log(`   * ${col.name}: ${count}`);
      }
      await connection.close();
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

listAll();
