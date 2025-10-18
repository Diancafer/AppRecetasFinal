const pool = require('./database');

async function checkTables() {
  try {
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('✅ Tablas existentes en la base de datos:');
    result.rows.forEach(table => {
      console.log('   -', table.table_name);
    });
    
    // Verificar estructura de usuarios
    const usersColumns = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Estructura de la tabla users:');
    usersColumns.rows.forEach(column => {
      console.log('   -', column.column_name, ':', column.data_type);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    pool.end();
  }
}

checkTables();