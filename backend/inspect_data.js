const mongoose = require('mongoose');

async function inspectData() {
  const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';
  
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to realmedicinedb');
    
    // Inspect Suppliers
    const suppliers = await mongoose.connection.db.collection('suppliers').find().limit(5).toArray();
    console.log('\n--- Suppliers (Top 5) ---');
    console.log(JSON.stringify(suppliers, null, 2));
    
    // Inspect Medicines
    const medicines = await mongoose.connection.db.collection('medicines').find().limit(5).toArray();
    console.log('\n--- Medicines (Top 5) ---');
    console.log(JSON.stringify(medicines, null, 2));

    // Inspect Purchases
    const purchases = await mongoose.connection.db.collection('purchases').find().limit(5).toArray();
    console.log('\n--- Purchases (Top 5) ---');
    console.log(JSON.stringify(purchases, null, 2));

    // Check for potential $ signs in string fields across all collections
    const collections = ['medicines', 'purchases', 'sales', 'reports', 'suppliers'];
    console.log('\n--- Searching for $ in strings ---');
    for (const colName of collections) {
      const docs = await mongoose.connection.db.collection(colName).find({ $text: { $search: "$" } }).limit(5).toArray().catch(e => []);
      // Text search might not be enabled, so fallback to regex on common fields
      const regexDocs = await mongoose.connection.db.collection(colName).find({
        $or: [
          { name: /\$/ },
          { description: /\$/ },
          { category: /\$/ },
          { medicineName: /\$/ },
          { title: /\$/ }
        ]
      }).limit(5).toArray();
      
      if (regexDocs.length > 0) {
        console.log(`Found $ in ${colName}:`, regexDocs.length, 'matches');
      } else {
        console.log(`No $ found in ${colName} (common string fields).`);
      }
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

inspectData();
