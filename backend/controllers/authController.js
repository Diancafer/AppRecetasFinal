const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '7d' });
};

exports.register = async (req, res) => {
  try {
    console.log('🔍 ===== REGISTER CONTROLLER =====');
    console.log('   Body completo:', req.body);
    console.log('   Tipo de body:', typeof req.body);
    console.log('   Keys del body:', Object.keys(req.body || {}));
    console.log('   Headers:', req.headers);
    console.log('   Content-Type:', req.headers['content-type']);
    
    // Verificar si el body está vacío
    if (!req.body || Object.keys(req.body).length === 0) {
      console.log('❌ EL BODY ESTÁ VACÍO - Problema con express.json()');
      return res.status(400).json({ error: 'El cuerpo de la solicitud está vacío' });
    }

    const { name, email, password } = req.body;

    console.log('📋 Campos extraídos en controller:');
    console.log('   name:', name, '(tipo:', typeof name, ')');
    console.log('   email:', email, '(tipo:', typeof email, ')');
    console.log('   password:', password ? '***' : 'UNDEFINED', '(tipo:', typeof password, ')');

    // Validaciones
    if (!name || !email || !password) {
      console.log('❌ Campos faltantes:', { name: !!name, email: !!email, password: !!password });
      return res.status(400).json({ 
        error: 'Todos los campos son requeridos',
        received: { name: !!name, email: !!email, password: !!password }
      });
    }

    console.log('🔍 Buscando usuario existente...');
    const existingUser = await User.findByEmail(email);
    
    if (existingUser) {
      console.log('❌ Usuario ya existe:', email);
      return res.status(400).json({ error: 'El usuario ya existe' });
    }

    console.log('👤 Llamando a User.create...');
    const user = await User.create({ name, email, password });
    
    console.log('🎉 Registro exitoso en controller');
    console.log('📦 Usuario creado:', user);
    
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });
    
  } catch (error) {
    console.error('💥 ERROR COMPLETO en register controller:');
    console.error('   Mensaje:', error.message);
    console.error('   Stack:', error.stack);
    
    res.status(500).json({ error: `Error interno del servidor: ${error.message}` });
  }
};

exports.login = async (req, res) => {
  try {
    console.log('🔐 ===== LOGIN CONTROLLER =====');
    console.log('   Body:', req.body);
    
    const { email, password } = req.body;

    console.log('🔍 Buscando usuario:', email);
    const user = await User.findByEmail(email);
    console.log('📊 Usuario encontrado:', user ? 'Sí' : 'No');
    
    if (!user) {
      console.log('❌ Usuario no encontrado');
      return res.status(400).json({ error: 'Credenciales inválidas' });
    }

    console.log('🔑 Comparando contraseñas...');
    const isMatch = await User.comparePassword(password, user.password);
    console.log('📋 Resultado comparación:', isMatch);
    
    if (!isMatch) {
      console.log('❌ Contraseña incorrecta');
      return res.status(400).json({ error: 'Credenciales inválidas' });
    }

    console.log('✅ Login exitoso para:', user.email);
    const token = generateToken(user.id);

    res.json({
      message: 'Login exitoso',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });
  } catch (error) {
    console.error('💥 ERROR en login controller:', error);
    res.status(500).json({ error: error.message });
  }
};