const http = require('http');

// Verificar si el puerto 5000 está respondiendo
const req = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api',
  method: 'GET',
  timeout: 5000
}, (res) => {
  console.log('✅ Servidor RESPONDE - Status:', res.statusCode);
});

req.on('error', (err) => {
  console.log('❌ Servidor NO RESPONDE - Error:', err.message);
});

req.on('timeout', () => {
  console.log('❌ Servidor NO RESPONDE - Timeout');
  req.destroy();
});

req.end();