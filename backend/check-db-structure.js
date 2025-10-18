const pool = require('./config/database');

async function checkDatabaseStructure() {
  try {
    console.log('🔍 Verificando estructura de la base de datos...');

    // Verificar tabla groups
    const groupsColumns = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'groups' 
      ORDER BY ordinal_position
    `);
    console.log('\n📁 Estructura de la tabla GROUPS:');
    groupsColumns.rows.forEach(col => {
      console.log(`   ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Verificar tabla recipes
    const recipesColumns = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'recipes' 
      ORDER BY ordinal_position
    `);
    console.log('\n🍳 Estructura de la tabla RECIPES:');
    recipesColumns.rows.forEach(col => {
      console.log(`   ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Verificar tabla users
    const usersColumns = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    console.log('\n👤 Estructura de la tabla USERS:');
    usersColumns.rows.forEach(col => {
      console.log(`   ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Verificar datos existentes
    const usersCount = await pool.query('SELECT COUNT(*) FROM users');
    const recipesCount = await pool.query('SELECT COUNT(*) FROM recipes');
    const groupsCount = await pool.query('SELECT COUNT(*) FROM groups');

    console.log('\n📊 Datos existentes:');
    console.log(`   Usuarios: ${usersCount.rows[0].count}`);
    console.log(`   Recetas: ${recipesCount.rows[0].count}`);
    console.log(`   Grupos: ${groupsCount.rows[0].count}`);

  } catch (error) {
    console.error('❌ Error verificando estructura:', error);
  } finally {
    pool.end();
  }
}

checkDatabaseStructure();