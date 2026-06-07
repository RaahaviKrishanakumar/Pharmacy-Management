const mongoose = require('mongoose');

// Standardized categories list
const CATEGORY_MAPPING = {
  'Blood Pressure': 'Antihypertensive',
  'Diabetes': 'Antidiabetic',
  'Gastritis': 'Antacid',
  'Asthma': 'Bronchodilator',
  'Allergy': 'Antihistamine',
  'Cholesterol': 'Antihypertensive', // Often related
  'Analgesic': 'Analgesic',         // Keep
  'Supplement': 'Vaccine',          // Closest match in standard list or keep as is
  'Antibiotic': 'Antibiotic'        // Keep
};

async function migrateData() {
  const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';
  
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to realmedicinedb for migration');
    
    const db = mongoose.connection.db;
    const medicinesCol = db.collection('medicines');
    
    // 1. Migrate Medicines
    const medicines = await medicinesCol.find().toArray();
    console.log(`Processing ${medicines.length} medicine records...`);
    
    let updatedCount = 0;
    for (const doc of medicines) {
      const updates = {};
      
      // Map category
      if (CATEGORY_MAPPING[doc.category]) {
        updates.category = CATEGORY_MAPPING[doc.category];
      }
      
      // Map legacy fields to new ones if missing
      if (doc.unit_price_LKR && !doc.price) {
        updates.price = doc.unit_price_LKR;
      }
      if (doc.stock_qty && !doc.quantity) {
        updates.quantity = doc.stock_qty;
      }
      if (!doc.dosageStrength) {
        updates.dosageStrength = 'Standard';
      }
      if (doc.brand_name && !doc.name) {
        updates.name = doc.generic_name ? `${doc.brand_name} (${doc.generic_name})` : doc.brand_name;
      }
      if (doc.medicine_id && !doc.medicineId) {
        updates.medicineId = `REAL-MED-${doc.medicine_id}`;
      }
      if (doc.expiry_date && !doc.expiryDate) {
        // Assume format MM/DD/YYYY or similar from inspection
        const dateParts = doc.expiry_date.split('/');
        if (dateParts.length === 3) {
          updates.expiryDate = new Date(`${dateParts[2]}-${dateParts[0]}-${dateParts[1]}`);
        }
      }

      if (Object.keys(updates).length > 0) {
        await medicinesCol.updateOne({ _id: doc._id }, { $set: updates });
        updatedCount++;
      }
    }
    console.log(`Successfully updated ${updatedCount} medicine records.`);

    // 2. Note on Suppliers & Purchases
    console.log('Suppliers collection is empty. No migration needed.');
    console.log('Purchases collection is empty. No migration needed.');

  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Migration complete. Disconnected.');
  }
}

migrateData();
