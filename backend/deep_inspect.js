const mongoose = require('mongoose');

async function analyzeFinerDetails() {
  const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';
  
  try {
    await mongoose.connect(MONGO_URI);
    
    // Check Category distribution in medicines
    const medicines = await mongoose.connection.db.collection('medicines').find().toArray();
    const categories = {};
    medicines.forEach(m => {
      categories[m.category] = (categories[m.category] || 0) + 1;
    });
    console.log('\n--- Medicine Category Distribution ---');
    console.log(categories);

    // Deep search for $ in ANY string field in ALL collections
    console.log('\n--- Deep Search for $ in all collections ---');
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    for (const col of collections) {
      const colName = col.name;
      // We'll search for any document where any field (recursive) contains $
      // This is hard with pure mongo query without knowing fields, so we'll fetch a sample or use a more broad search
      const docs = await db.collection(colName).find({
        $or: [
          { name: /\$/ },
          { description: /\$/ },
          { notes: /\$/ },
          { category: /\$/ },
          { medicineName: /\$/ },
          { brand: /\$/ },
          { generic: /\$/ },
          { remarks: /\$/ }
        ]
      }).toArray();
      
      if (docs.length > 0) {
        console.log(`Found $ in [${colName}]: ${docs.length} documents.`);
        // List unique fields containing $
        docs.slice(0, 1).forEach(doc => {
          console.log('  Example document ID:', doc._id);
        });
      }
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

analyzeFinerDetails();
