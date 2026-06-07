const mongoose = require('mongoose');
const Medicine = require('./src/modules/IMS/models/Medicine');

const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';

async function test() {
  console.log('Test: Connecting to MongoDB...');
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ Connected to MongoDB');
    
    console.log('Test: Fetching medicines count...');
    const count = await Medicine.countDocuments();
    console.log(`✅ Success! Found ${count} medicines.`);
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Failed:', err.message);
    process.exit(1);
  }
}

test();
