const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';

async function inspect() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to realmedicinedb');
    
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));
    
    // Dynamically fetch first few docs from 'medicines'
    const medicines = await mongoose.connection.db.collection('medicines').find({}).limit(5).toArray();
    console.log('Sample Medicines:', JSON.stringify(medicines, null, 2));
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

inspect();
