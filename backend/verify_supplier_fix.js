const http = require('http');

const testSupplier = {
  name: "Test Automation Supplier " + Date.now(),
  contact: "555-0199",
  email: "test@example.com",
  street: "123 Test St",
  city: "Test City",
  postalCode: "12345"
};

const data = JSON.stringify(testSupplier);

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/suppliers',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log(`Status Code: ${res.statusCode}`);
    try {
      const response = JSON.parse(body);
      console.log('Response Body:', JSON.stringify(response, null, 2));

      if (res.statusCode === 201 && response.success) {
        console.log('✅ POST /api/suppliers verified successfully!');
        
        if (response.data.contactNumber === testSupplier.contact) {
          console.log('✅ Field mapping for contactNumber verified.');
        } else {
          console.log('❌ Field mapping for contactNumber failed: ' + response.data.contactNumber);
        }
        
        if (response.data.address && response.data.address.city === testSupplier.city) {
          console.log('✅ Field mapping for address verified.');
        } else {
          console.log('❌ Field mapping for address failed.');
        }
      } else {
        console.log('❌ POST /api/suppliers failed.');
      }
    } catch (e) {
      console.error('Failed to parse response body:', body);
    }
  });
});

req.on('error', (error) => {
  console.error('Error during test:', error.message);
  if (error.code === 'ECONNREFUSED') {
    console.log('Is the server running on port 5000?');
  }
});

req.write(data);
req.end();
