const pool = require('./config/database');

async function createMissingTables() {
  try {
    console.log('🔧 Creando tablas faltantes...');

    // Crear tabla recipe_groups si no existe
    await pool.query(`
      CREATE TABLE IF NOT EXISTS recipe_groups (
        recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
        group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (recipe_id, group_id)
      )
    `);
    console.log('✅ Tabla recipe_groups verificada/creada');

    // Verificar que todas las tablas necesarias existan
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'recipes', 'groups', 'recipe_groups')
    `);

    console.log('📋 Tablas existentes:');
    tables.rows.forEach(table => {
      console.log(`   - ${table.table_name}`);
    });

    // Verificar datos de ejemplo
    console.log('\n📊 Verificando datos existentes:');
    
    const usersCount = await pool.query('SELECT COUNT(*) FROM users');
    console.log(`   👤 Usuarios: ${usersCount.rows[0].count}`);
    
    const recipesCount = await pool.query('SELECT COUNT(*) FROM recipes');
    console.log(`   🍳 Recetas: ${recipesCount.rows[0].count}`);
    
    const groupsCount = await pool.query('SELECT COUNT(*) FROM groups');
    console.log(`   📁 Grupos: ${groupsCount.rows[0].count}`);

    console.log('\n🎉 Proceso completado!');

  } catch (error) {
    console.error('❌ Error creando tablas:', error);
  } finally {
    pool.end();
  }
}

createMissingTables();