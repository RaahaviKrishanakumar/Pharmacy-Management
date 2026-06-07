const { spawn } = require('child_process');
const mongoose = require('mongoose');
const path = require('path');

async function testManual() {
  const MONGO_URI = 'mongodb://localhost:27017/realmedicinedb';
  try {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;
    const salesCol = db.collection('sales');
    const medsCol = db.collection('medicines');

    const med = await medsCol.findOne();
    const medName = med.brand_name || med.generic_name;
    console.log(`Testing for medicine: ${medName}`);

    const rawSales = await salesCol.find({ medicine_id: String(med.medicine_id) }).toArray();
    
    // Transform to format expected by Python script: [{date: "YYYY-MM-DD", sales_qty: N}]
    const records = rawSales.map(s => {
      const parts = s.date.split('/');
      return {
        date: `${parts[2]}-${parts[0].padStart(2, '0')}-01`,
        sales_qty: s.sales_qty
      };
    });

    const payload = {
      records,
      months: 3,
      test_months: 3,
      use_auto_arima: true
    };

    const scriptPath = path.join(__dirname, 'src', 'modules', 'Reports', 'services', 'arima_forecast.py');
    const pythonExecutable = 'python';

    console.log(`Spawning Python: ${pythonExecutable} ${scriptPath}`);
    const child = spawn(pythonExecutable, [scriptPath], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', data => stdout += data);
    child.stderr.on('data', data => stderr += data);

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();

    child.on('close', code => {
      console.log(`Python process exited with code ${code}`);
      if (stdout) {
        console.log('STDOUT:');
        try {
          const result = JSON.parse(stdout);
          console.log(JSON.stringify(result, null, 2));
        } catch (e) {
          console.log(stdout);
        }
      }
      if (stderr) {
        console.log('STDERR:');
        console.log(stderr);
      }
      mongoose.disconnect();
    });

  } catch (err) {
    console.error('Error:', err);
    mongoose.disconnect();
  }
}

testManual();
