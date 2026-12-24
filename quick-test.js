console.log('🔍 Testing ElderCare Backend Server...');

const http = require('http');

const req = http.get('http://localhost:3000/health', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('✅ Backend Server is RUNNING!');
    console.log('📊 Response:', data);
    console.log('🌐 Server URL: http://localhost:3000');
    process.exit(0);
  });
});

req.on('error', (err) => {
  console.log('❌ Backend server not responding');
  console.log('💡 Try running: start-backend-simple.bat');
  process.exit(1);
});

req.setTimeout(2000, () => {
  console.log('⏰ Server not ready yet, may still be starting...');
  process.exit(1);
});