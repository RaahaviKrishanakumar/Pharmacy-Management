const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

async function seedSalesForReal() {
  const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';
  try {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;

    const collections = await db.listCollections().toArray();
    const collectionNames = new Set(collections.map((c) => c.name));
    const medicineCollections = ['medicine', 'medicines'].filter((name) => collectionNames.has(name));

    // Seed all available medicines so forecasting is not limited to a few names.
    let meds = [];
    const seenMedicineIds = new Set();
    for (const collectionName of medicineCollections) {
      const docs = await db.collection(collectionName).find().toArray();
      for (const doc of docs) {
        const medicineId = String(doc.medicine_id || doc.medicineId || '').trim();
        if (!medicineId || seenMedicineIds.has(medicineId)) continue;
        seenMedicineIds.add(medicineId);
        meds.push({ ...doc, medicine_id: medicineId });
      }
    }

    if (meds.length === 0) {
      console.log('No medicines found in realmedicinedb (checked medicine + medicines). Trying bootstrap from out.json...');

      const outJsonPath = path.join(__dirname, 'out.json');
      let bootstrapMeds = [];
      if (fs.existsSync(outJsonPath)) {
        try {
          const outRows = JSON.parse(fs.readFileSync(outJsonPath, 'utf8'));
          const medicineMap = new Map();

          for (const row of outRows) {
            const medId = String(row.medicine_id || '').trim();
            if (!medId || medicineMap.has(medId)) continue;

            medicineMap.set(medId, {
              medicine_id: medId,
              medicineId: row.medicineId || `REAL-MED-${medId}`,
              name: row.name || row.brand_name || row.generic_name || `Medicine ${medId}`,
              brand_name: row.brand_name || '',
              generic_name: row.generic_name || '',
              category: row.category || 'General',
              unit_price_LKR: Number(row.unit_price_LKR || row.price || 100),
              stock_qty: Number(row.stock_qty || row.quantity || 0),
              restock_threshold: Number(row.restock_threshold || row.threshold || 50),
              expiry_date: row.expiry_date || row.expiryDate || null,
              active: row.active !== false
            });
          }

          bootstrapMeds = Array.from(medicineMap.values());
        } catch (parseErr) {
          console.log(`Failed to parse out.json: ${parseErr.message}`);
        }
      }

      if (!bootstrapMeds.length) {
        const defaultNames = ['Panadol', 'Amoxicillin', 'Metformin', 'Ventolin', 'Cetirizine', 'Omeprazole'];
        bootstrapMeds = defaultNames.map((name, idx) => ({
          medicine_id: String(idx + 1),
          medicineId: `REAL-MED-${idx + 1}`,
          name,
          brand_name: name,
          generic_name: name,
          category: 'General',
          unit_price_LKR: 100,
          stock_qty: 1000,
          restock_threshold: 100,
          active: true
        }));
      }

      const targetCollection = collectionNames.has('medicines') ? 'medicines' : 'medicine';
      if (!collectionNames.has(targetCollection)) {
        await db.createCollection(targetCollection);
      }

      await db.collection(targetCollection).insertMany(bootstrapMeds);
      console.log(`Bootstrapped ${bootstrapMeds.length} medicines into ${targetCollection}.`);
      meds = bootstrapMeds;

      if (meds.length === 0) {
        console.log('No medicines available after bootstrap attempt.');
        return;
      }
    }

    const salesCol = db.collection('sales');
    await salesCol.deleteMany({}); // Clear existing if any

    const today = new Date();
    const salesData = [];

    // For each medicine, seed 12 months of sales data
    for (const med of meds) {
      console.log(`Seeding sales for: ${med.brand_name || med.generic_name} (ID: ${med.medicine_id})`);
      for (let i = 0; i < 12; i++) {
        const saleDate = new Date(today.getFullYear(), today.getMonth() - i, 15);
        // Random sales between 10 and 50
        const qty = Math.floor(Math.random() * 40) + 10;
        salesData.push({
          medicine_id: String(med.medicine_id),
          sales_qty: qty,
          date: `${saleDate.getMonth() + 1}/${saleDate.getDate()}/${saleDate.getFullYear()}`, // Format expected by reportController
          total_price: qty * (med.unit_price_LKR || 100)
        });
      }
    }

    await salesCol.insertMany(salesData);
    console.log(`Seeded ${salesData.length} sales records into realmedicinedb.`);

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

seedSalesForReal();
