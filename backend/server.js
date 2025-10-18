const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const recipeRoutes = require('./routes/recipes');
const groupRoutes = require('./routes/groups');

// Importar el controlador de auth para la ruta temporal
const authController = require('./controllers/authController');

const app = express();

// ✅ MIDDLEWARE CRÍTICO - ORDEN CORRECTO Y CONFIGURACIÓN COMPLETA
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    try {
      console.log('📦 Raw body received, length:', buf.length);
      console.log('📦 Body content (first 500 chars):', buf.toString('utf8').substring(0, 500));
    } catch (error) {
      console.log('❌ Error reading raw body:', error.message);
    }
  }
}));

app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb' 
}));

app.use(cors());

// 🔧 RUTA DE DEBUG PARA VERIFICAR PARSEO
app.post('/api/debug-body', (req, res) => {
  console.log('🔍 DEBUG BODY - Body recibido:', req.body);
  console.log('🔍 DEBUG BODY - Headers:', req.headers);
  res.json({ 
    received: true, 
    body: req.body,
    headers: req.headers 
  });
});

// 🔧 RUTA TEMPORAL PARA REGISTRO - DIRECTA
app.post('/api/register-temp', (req, res) => {
  console.log('🔧 ===== REGISTER TEMPORAL ROUTE =====');
  console.log('   Body en ruta temporal:', req.body);
  console.log('   Content-Type:', req.headers['content-type']);
  
  // Llamar directamente al controlador
  authController.register(req, res);
});

// Ruta de prueba principal
app.get('/api', (req, res) => {
  res.json({ message: 'API de Recetas funcionando' });
});

// 🔧 RUTA PARA VERIFICAR SI EL PROBLEMA ES EL ORDEN DE RUTAS
app.get('/api/test-order', (req, res) => {
  console.log('✅ Ruta test-order accedida correctamente');
  res.json({ message: 'Ruta de prueba funcionando', timestamp: new Date().toISOString() });
});

// Routes (en el orden correcto)
console.log('🔄 Cargando rutas...');
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/groups', groupRoutes);
console.log('✅ Todas las rutas cargadas');

// Manejo de errores para rutas no encontradas
app.use('*', (req, res) => {
  console.log('❌ Ruta no encontrada:', req.originalUrl);
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo global de errores
app.use((error, req, res, next) => {
  console.error('💥 Error global no manejado:', error);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 5000;

// Información de red
const os = require('os');
function getNetworkInfo() {
  const interfaces = os.networkInterfaces();
  console.log('🌐 ===== INFORMACIÓN DE RED =====');
  Object.keys(interfaces).forEach((ifname) => {
    interfaces[ifname].forEach((iface) => {
      if ('IPv4' === iface.family && !iface.internal) {
        console.log(`   📍 ${ifname}: ${iface.address}`);
      }
    });
  });
  console.log('================================');
}

getNetworkInfo();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`🔧 Rutas disponibles:`);
  console.log(`   - http://localhost:${PORT}/api`);
  console.log(`   - http://192.168.2.113:${PORT}/api`);
  console.log(`   - http://localhost:${PORT}/api/debug-body`);
  console.log(`   - http://localhost:${PORT}/api/register-temp`);
  console.log(`   - http://localhost:${PORT}/api/test-order`);
  console.log(`================================`);
});

// Manejo graceful de cierre
process.on('SIGINT', () => {
  console.log('\n🛑 Cerrando servidor gracefulmente...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Servidor terminado.');
  process.exit(0);
});