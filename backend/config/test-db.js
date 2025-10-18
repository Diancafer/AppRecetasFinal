const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function testConnection() {
  let client;
  try {
    client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log('✅ Conexión a PostgreSQL exitosa:', result.rows[0]);
    
    // Verificar tablas
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('📊 Tablas en la base de datos:');
    tables.rows.forEach(table => {
      console.log('   -', table.table_name);
    });
    
  } catch (error) {
    console.error('❌ Error de conexión a PostgreSQL:', error.message);
    console.log('📝 Verifica:');
    console.log('   1. Que PostgreSQL esté ejecutándose');
    console.log('   2. Las credenciales en el archivo .env');
    console.log('   3. Que la base de datos y usuario existan');
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

testConnection();