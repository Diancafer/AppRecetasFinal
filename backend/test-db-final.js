const { Pool } = require('pg');
require('dotenv').config();

console.log('🔄 Iniciando prueba de permisos...');
console.log('📋 Configuración:');
console.log('   Usuario:', process.env.DB_USER);
console.log('   BD:', process.env.DB_NAME);
console.log('   Host:', process.env.DB_HOST);

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function testPermissions() {
  let client;
  try {
    console.log('\n1. 🔐 Conectando a la base de datos...');
    client = await pool.connect();
    console.log('   ✅ Conexión exitosa');

    console.log('\n2. 🔍 Probando SELECT en users...');
    const selectResult = await client.query('SELECT COUNT(*) as count FROM users');
    console.log('   ✅ SELECT funciona. Registros:', selectResult.rows[0].count);

    console.log('\n3. 📝 Probando INSERT en users...');
    const insertResult = await client.query(
      `INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, email`,
      ['Usuario Test', 'test_final@example.com', 'temp_password123']
    );
    console.log('   ✅ INSERT funciona. Usuario creado:', insertResult.rows[0].email);

    console.log('\n4. ✏️ Probando UPDATE en users...');
    const updateResult = await client.query(
      'UPDATE users SET name = $1 WHERE email = $2 RETURNING name',
      ['Usuario Test Modificado', 'test_final@example.com']
    );
    console.log('   ✅ UPDATE funciona. Nombre actualizado:', updateResult.rows[0].name);

    console.log('\n5. 🗑️ Probando DELETE en users...');
    const deleteResult = await client.query(
      'DELETE FROM users WHERE email = $1 RETURNING id',
      ['test_final@example.com']
    );
    console.log('   ✅ DELETE funciona. ID eliminado:', deleteResult.rows[0].id);

    console.log('\n🎉 ¡TODOS LOS PERMISOS FUNCIONAN CORRECTAMENTE!');
    console.log('💡 El usuario recetas_user tiene todos los privilegios necesarios.');

  } catch (error) {
    console.error('\n💥 ERROR CRÍTICO:');
    console.error('   Mensaje:', error.message);
    console.error('   Código:', error.code);
    
    if (error.code === '42501') {
      console.error('\n🔧 SOLUCIÓN:');
      console.error('   1. Ejecuta los comandos SQL en pgAdmin como usuario postgres');
      console.error('   2. Asegúrate de estar conectado a la base de datos recetas_db');
      console.error('   3. Verifica que el usuario recetas_user exista');
    }
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

testPermissions();