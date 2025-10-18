const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function testUserPermissions() {
  let client;
  try {
    console.log('🔐 Probando conexión como:', process.env.DB_USER);
    console.log('📊 Base de datos:', process.env.DB_NAME);
    
    client = await pool.connect();
    
    // Test 1: SELECT en users
    console.log('🔍 Probando SELECT en users...');
    const selectResult = await client.query('SELECT COUNT(*) as count FROM users');
    console.log('✅ SELECT funciona. Registros:', selectResult.rows[0].count);
    
    // Test 2: INSERT en users
    console.log('📝 Probando INSERT en users...');
    const insertResult = await client.query(`
      INSERT INTO users (name, email, password) 
      VALUES ($1, $2, $3) 
      RETURNING id
    `, ['Test User', 'test2@example.com', 'temp_password']);
    console.log('✅ INSERT funciona. ID creado:', insertResult.rows[0].id);
    
    // Test 3: DELETE (limpiar)
    await client.query('DELETE FROM users WHERE email = $1', ['test2@example.com']);
    console.log('🧹 Test cleanup completado');
    
    console.log('🎉 TODAS las pruebas pasaron! El usuario tiene los permisos correctos.');
    
  } catch (error) {
    console.error('❌ Error de permisos:');
    console.error('📌 Mensaje:', error.message);
    console.error('🗄️ Código PostgreSQL:', error.code);
    console.error('🔧 Detalle:', error.detail);
    console.error('💡 Solución: Revisa los permisos en pgAdmin');
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

testUserPermissions();