const mongoose = require('mongoose');
const Medicine = require('./src/modules/IMS/models/Medicine');

mongoose.connect('mongodb://127.0.0.1:27017/realmedicinedb').then(async () => {
  try {
    const meds = await Medicine.find().sort({ createdAt: -1 });
    console.log('Mongoose returned count:', meds.length);
    if (meds.length <= 5) {
      console.log('Meds:', meds.map(m => m.name));
    }
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
});
