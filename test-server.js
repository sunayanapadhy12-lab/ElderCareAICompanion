const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/health',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('✅ Backend server is running!');
    console.log('Response:', data);
    process.exit(0);
  });
});

req.on('error', (err) => {
  console.log('❌ Backend server is not running');
  console.log('Error:', err.message);
  process.exit(1);
});

req.setTimeout(3000, () => {
  console.log('⏰ Server response timeout');
  req.destroy();
  process.exit(1);
});

req.end();