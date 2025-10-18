const pool = require('./database');

async function testConnection() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Conexión a PostgreSQL exitosa:', result.rows[0]);
    
    // Verificar tablas
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('📊 Tablas existentes:', tables.rows.map(row => row.table_name));
    
  } catch (error) {
    console.error('❌ Error de conexión a PostgreSQL:', error.message);
  }
}

testConnection();