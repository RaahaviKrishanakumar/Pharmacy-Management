const mongoose = require('mongoose');

async function checkSales() {
  const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';
  try {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;
    
    // Check 'sales' collection
    const salesCount = await db.collection('sales').countDocuments();
    console.log(`Total sales records: ${salesCount}`);
    
    if (salesCount > 0) {
      const sampleSales = await db.collection('sales').find().limit(5).toArray();
      console.log('Sample sales records:');
      console.log(JSON.stringify(sampleSales, null, 2));
      
      const distinctMeds = await db.collection('sales').distinct('medicine_id');
      console.log(`Number of distinct medicines in sales: ${distinctMeds.length}`);
      console.log(`Medicine IDs: ${distinctMeds.slice(0, 10).join(', ')}`);
    } else {
        // Check 'sale' collection
        const saleCount = await db.collection('sale').countDocuments();
        console.log(`Total 'sale' records: ${saleCount}`);
    }

    // Check 'medicine' collection to map IDs to names
    const medsCount = await db.collection('medicine').countDocuments();
    console.log(`Total medicines: ${medsCount}`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

checkSales();
