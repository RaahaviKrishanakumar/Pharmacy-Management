const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Models
const IMS_Medicine = require('./src/modules/IMS/models/Medicine');
const IM_User = require('./src/modules/IM/models/User');
const PM_Sale = require('./src/modules/PM/models/Sale');
const SM_Supplier = require('./src/modules/SM/models/Supplier');
const SM_Purchase = require('./src/modules/SM/models/Purchase');

// Note: IMS_Medicine holds the strictest 'Medicine' schema which both IMS and IM use.
// We will insert into this model to satisfy all requirements.

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/pharmacy_management_system';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Promise.all([
      IMS_Medicine.deleteMany({}),
      IM_User.deleteMany({}),
      PM_Sale.deleteMany({}),
      SM_Supplier.deleteMany({}),
      SM_Purchase.deleteMany({})
    ]);
    console.log('Cleared existing collections.');

    // 1. Seed Users
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const users = await IM_User.insertMany([
      { name: 'System Admin', email: 'admin@pharmaai.com', password: hashedPassword, role: 'admin', status: 'active' },
      { name: 'John Doe', email: 'john@pharmaai.com', password: hashedPassword, role: 'staff', status: 'active' },
      { name: 'Sarah Jane', email: 'sarah@pharmaai.com', password: hashedPassword, role: 'staff', status: 'active' }
    ]);
    console.log('Seeded Users.');

    // 2. Seed Suppliers
    const suppliers = await SM_Supplier.insertMany([
      { name: 'MediCorp Global', contactNumber: '0112345678', email: 'info@medicorp.com', address: { street: 'Pharma St', city: 'Colombo', postalCode: '00100' } },
      { name: 'Pharma Plus Inc', contactNumber: '0118765432', email: 'sales@pharmaplus.com', address: { street: 'Health Rd', city: 'Kandy', postalCode: '20000' } },
      { name: 'BioHealth Labs', contactNumber: '0114455667', email: 'support@biohealth.com', address: { street: 'Science Ave', city: 'Galle', postalCode: '80000' } }
    ]);
    console.log('Seeded Suppliers.');

    // 3. Seed Medicines - Unified to satisfy IMS (stricter) and IM (less strict)
    // Fields: medicineId, name, category (Tablet/Syrup/Injection), dosageStrength, quantity/stock, price, expiryDate, manufacturer, supplier, batchNo, sku, active
    const medicinesData = [
      { 
        medicineId: 'MED-001', name: 'Amoxicillin 500mg', category: 'Tablet', dosageStrength: '500mg', 
        quantity: 250, stock: 250, price: 15.50, expiryDate: new Date('2027-10-15'), 
        manufacturer: 'MediCorp', supplier: 'MediCorp Global', batchNo: 'B-AMX-01', sku: 'AMX-500', active: true 
      },
      { 
        medicineId: 'MED-002', name: 'Paracetamol 500mg', category: 'Tablet', dosageStrength: '500mg', 
        quantity: 15, stock: 15, price: 5.00, expiryDate: new Date('2027-05-20'), 
        manufacturer: 'GenericLabs', supplier: 'Pharma Plus Inc', batchNo: 'B-PCM-99', sku: 'PCM-500', active: true 
      },
      { 
        medicineId: 'MED-003', name: 'Cetirizine Syrup 10mg', category: 'Syrup', dosageStrength: '10mg/5ml', 
        quantity: 500, stock: 500, price: 8.25, expiryDate: new Date('2027-04-10'), 
        manufacturer: 'AllergyFree', supplier: 'BioHealth Labs', batchNo: 'B-CET-12', sku: 'CET-10', active: true 
      },
      { 
        medicineId: 'MED-004', name: 'Ibuprofen 400mg', category: 'Tablet', dosageStrength: '400mg', 
        quantity: 100, stock: 100, price: 12.00, expiryDate: new Date('2027-12-01'), 
        manufacturer: 'QuickRelief', supplier: 'MediCorp Global', batchNo: 'B-IBU-01', sku: 'IBU-400', active: true 
      },
      { 
        medicineId: 'MED-005', name: 'Zithromax Injection', category: 'Injection', dosageStrength: '250mg', 
        quantity: 45, stock: 45, price: 45.00, expiryDate: new Date('2028-01-01'), 
        manufacturer: 'ZithroBio', supplier: 'BioHealth Labs', batchNo: 'B-AZI-05', sku: 'AZI-250', active: true 
      },
      { 
        medicineId: 'MED-006', name: 'Insulin Glargine', category: 'Injection', dosageStrength: '100iu', 
        quantity: 5, stock: 5, price: 120.00, expiryDate: new Date('2027-12-15'), 
        manufacturer: 'Lilly', supplier: 'Pharma Plus Inc', batchNo: 'B-INS-GL', sku: 'INS-GL', active: true 
      }
    ];
    
    const seededMedicines = await IMS_Medicine.insertMany(medicinesData);
    console.log(`Seeded ${seededMedicines.length} Medicines.`);

    // 4. Seed Sales (PM) - Past 180 days distributed
    const today = new Date();
    const salesData = [];
    for (let i = 0; i < 40; i++) {
        const saleDate = new Date();
        saleDate.setDate(today.getDate() - Math.floor(Math.random() * 180));
        
        // Randomly pick medicines for sale
        const med1 = seededMedicines[Math.floor(Math.random() * seededMedicines.length)];
        const med2 = seededMedicines[Math.floor(Math.random() * seededMedicines.length)];
        
        salesData.push({
            billNumber: `BILL-${1000 + i}`,
            customerName: `Customer ${i + 1}`,
            medicines: [
                { medicineId: med1._id, name: med1.name, price: med1.price, quantity: Math.floor(Math.random() * 3) + 1 },
                { medicineId: med2._id, name: med2.name, price: med2.price, quantity: Math.floor(Math.random() * 2) + 1 }
            ],
            total: 0, // Handled below
            soldBy: 'admin@pharmaai.com',
            date: saleDate,
            month: saleDate.getMonth() + 1,
            year: saleDate.getFullYear()
        });
        
        // Calculate total
        salesData[i].total = salesData[i].medicines.reduce((sum, m) => sum + (m.price * m.quantity), 0);
    }
    await PM_Sale.insertMany(salesData);
    console.log('Seeded Sales History.');

    // 5. Seed Purchases (SM)
    await SM_Purchase.insertMany([
      { 
        supplier: suppliers[0]._id, 
        totalCost: 5000, 
        deliveryStatus: 'Delivered', 
        purchaseDate: new Date('2026-03-01'), 
        items: [{ medicineName: 'Amoxicillin 500mg', quantity: 500, costPrice: 10.00, subtotal: 5000 }] 
      },
      { 
        supplier: suppliers[1]._id, 
        totalCost: 1200, 
        deliveryStatus: 'Pending', 
        purchaseDate: new Date('2026-03-20'), 
        items: [{ medicineName: 'Paracetamol 500mg', quantity: 300, costPrice: 4.00, subtotal: 1200 }] 
      }
    ]);
    console.log('Seeded Purchase Orders.');

    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
