const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';

async function migrate() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to realmedicinedb for migration...');
    
    const medicines = await mongoose.connection.db.collection('medicines').find({}).toArray();
    console.log(`Found ${medicines.length} records. Starting transformation...`);
    
    let updatedCount = 0;
    for (const med of medicines) {
      const updateData = {};
      
      // Map medicine_id to medicineId (string)
      if (med.medicine_id && !med.medicineId) {
        updateData.medicineId = `REAL-MED-${med.medicine_id}`;
      }
      
      // Map brand_name/generic_name to name
      if (!med.name) {
        updateData.name = med.brand_name ? `${med.brand_name} (${med.generic_name})` : med.generic_name;
      }
      
      // Map unit_price_LKR to price
      if (med.unit_price_LKR !== undefined && med.price === undefined) {
        updateData.price = med.unit_price_LKR;
      }
      
      // Map stock_qty to quantity AND stock
      if (med.stock_qty !== undefined) {
        if (med.quantity === undefined) updateData.quantity = med.stock_qty;
        if (med.stock === undefined) updateData.stock = med.stock_qty;
      }
      
      // Map expiry_date to expiryDate
      if (med.expiry_date && !med.expiryDate) {
        updateData.expiryDate = new Date(med.expiry_date);
      }
      
      // Map restock_threshold to threshold
      if (med.restock_threshold !== undefined && med.threshold === undefined) {
        updateData.threshold = med.restock_threshold;
      }

      // Map batch_id to batchNo (for IM) AND batchNumber (for IMS/Frontend)
      if (med.batch_id) {
        if (!med.batchNo) updateData.batchNo = med.batch_id;
        if (!med.batchNumber) updateData.batchNumber = med.batch_id;
      }

      // Map manufacturer to supplierId (to show something in the supplier column)
      if (med.manufacturer && !med.supplierId) {
        updateData.supplierId = med.manufacturer;
      }

      // Default Active state
      if (med.active === undefined) updateData.active = true;

      // Ensure dosageStrength is present (required by IMS model)
      if (!med.dosageStrength) {
        updateData.dosageStrength = 'Standard';
      }

      if (Object.keys(updateData).length > 0) {
        await mongoose.connection.db.collection('medicines').updateOne(
          { _id: med._id },
          { $set: updateData }
        );
        updatedCount++;
      }
    }
    
    console.log(`✅ Transformation complete. Updated ${updatedCount} records.`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Integration failed:', err);
    process.exit(1);
  }
}

migrate();
