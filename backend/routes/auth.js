// routes/auth.js - VERSIÓN CORREGIDA
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// 🛑 ELIMINA CUALQUIER middleware de autenticación de estas rutas
// ❌ NO uses authMiddleware aquí
// ❌ NO uses body-parser aquí
// ❌ NO uses ningún otro middleware

// ✅ RUTAS PÚBLICAS - SIN MIDDLEWARE
router.post('/register', (req, res, next) => {
  console.log('🛣️ ==== AUTH REGISTER ROUTE ====');
  console.log('   Body en la ruta:', req.body);
  console.log('   Content-Type:', req.headers['content-type']);
  next();
}, authController.register);

router.post('/login', authController.login);

module.exports = router;