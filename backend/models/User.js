const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    console.log('🔑 USER.CREATE - Datos recibidos:', { 
      name: userData.name, 
      email: userData.email,
      password: userData.password ? '***' : 'UNDEFINED'
    });
    
    const { name, email, password } = userData;

    // Validaciones básicas
    if (!name || !email || !password) {
      throw new Error('Nombre, email y contraseña son requeridos');
    }

    if (typeof password !== 'string') {
      throw new Error('Formato de contraseña inválido');
    }

    try {
      console.log('🔑 Hasheando contraseña...');
      
      // Hash de la contraseña
      const hashedPassword = await bcrypt.hash(password, 10);
      console.log('✅ Contraseña hasheada correctamente');
      
      // Insertar en la base de datos
      const result = await pool.query(
        `INSERT INTO users (name, email, password) 
         VALUES ($1, $2, $3) 
         RETURNING id, name, email, created_at, updated_at`,
        [name, email, hashedPassword]
      );
      
      const newUser = result.rows[0];
      console.log('✅ Usuario creado exitosamente en la BD:', {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
      });
      
      return newUser;
      
    } catch (error) {
      console.error('❌ ERROR DETALLADO EN User.create:', {
        message: error.message,
        code: error.code,
        detail: error.detail,
        table: error.table,
        constraint: error.constraint,
        stack: error.stack
      });
      
      // Manejar errores específicos de PostgreSQL
      if (error.code === '23505') { // unique violation
        throw new Error('El email ya está registrado');
      } else if (error.code === '23502') { // not null violation
        throw new Error('Faltan campos obligatorios');
      } else if (error.code === '42P01') { // table doesn't exist
        throw new Error('La tabla users no existe en la base de datos');
      }
      
      throw new Error('Error al crear el usuario: ' + error.message);
    }
  }

  static async findByEmail(email) {
    try {
      console.log('🔍 Buscando usuario por email:', email);
      
      const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      
      console.log('✅ Busqueda por email completada:', result.rows[0] ? 'Usuario encontrado' : 'Usuario no encontrado');
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error en findByEmail:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      console.log('🔍 Buscando usuario por ID:', id);
      
      const result = await pool.query(
        'SELECT id, name, email, created_at, updated_at FROM users WHERE id = $1',
        [id]
      );
      
      console.log('✅ Busqueda por ID completada:', result.rows[0] ? 'Usuario encontrado' : 'Usuario no encontrado');
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error en findById:', error);
      throw error;
    }
  }

  static async comparePassword(password, hashedPassword) {
    try {
      console.log('🔐 Comparando contraseñas...');
      
      if (!password || !hashedPassword) {
        console.log('❌ Password o hash faltante');
        return false;
      }
      
      const isMatch = await bcrypt.compare(password, hashedPassword);
      console.log('✅ Resultado comparación:', isMatch);
      
      return isMatch;
    } catch (error) {
      console.error('❌ Error en comparePassword:', error);
      return false;
    }
  }

  static async update(id, userData) {
    try {
      console.log('✏️ Actualizando usuario:', id);
      
      const { name, email } = userData;
      
      const result = await pool.query(
        `UPDATE users 
         SET name = $1, email = $2, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $3 
         RETURNING id, name, email, created_at, updated_at`,
        [name, email, id]
      );
      
      console.log('✅ Usuario actualizado exitosamente');
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error en update:', error);
      throw error;
    }
  }

  static async delete(id) {
    try {
      console.log('🗑️ Eliminando usuario:', id);
      
      const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
      
      console.log('✅ Usuario eliminado exitosamente');
      return result.rows[0];
    } catch (error) {
      console.error('❌ Error en delete:', error);
      throw error;
    }
  }

  // Método adicional para verificar si bcrypt funciona
  static async testBcrypt() {
    try {
      console.log('🧪 Probando funcionalidad de bcrypt...');
      const testPassword = 'test123';
      const hash = await bcrypt.hash(testPassword, 10);
      const isMatch = await bcrypt.compare(testPassword, hash);
      
      console.log('✅ Test bcrypt:', {
        password: testPassword,
        hash: hash.substring(0, 20) + '...',
        match: isMatch
      });
      
      return isMatch;
    } catch (error) {
      console.error('❌ Test bcrypt falló:', error);
      return false;
    }
  }
}

module.exports = User;