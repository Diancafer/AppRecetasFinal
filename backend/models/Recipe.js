const pool = require('../config/database');

class Recipe {
  static async create(recipeData) {
    const { title, description, ingredients, instructions, prep_time_minutes, servings, user_id } = recipeData;
    
    console.log('🍳 Recipe.create - Datos recibidos:', { 
      title, 
      user_id,
      ingredients_count: ingredients ? ingredients.length : 0,
      instructions_count: instructions ? instructions.length : 0,
      prep_time_minutes
    });
    
    // ✅ CORREGIDO: Usar los nombres reales de las columnas
    const result = await pool.query(
      `INSERT INTO recipes (title, description, ingredients, instructions, prep_time_minutes, servings, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [title, description, JSON.stringify(ingredients), JSON.stringify(instructions), prep_time_minutes, servings, user_id]
    );
    return result.rows[0];
  }

  static async findByTitleAndUser(title, userId) {
    const result = await pool.query(
      'SELECT * FROM recipes WHERE title = $1 AND user_id = $2',
      [title, userId]
    );
    return result.rows[0];
  }

  static async findByUserId(userId) {
    console.log('🔍 Recipe.findByUserId - Buscando recetas para usuario:', userId);
    const result = await pool.query(
      'SELECT * FROM recipes WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    console.log(`✅ Se encontraron ${result.rows.length} recetas para el usuario`);
    return result.rows;
  }

  static async findAll() {
    console.log('📋 Recipe.findAll - Obteniendo todas las recetas');
    const result = await pool.query(
      `SELECT r.*, u.name as author_name 
       FROM recipes r 
       JOIN users u ON r.user_id = u.id 
       ORDER BY r.created_at DESC`
    );
    console.log(`✅ Se encontraron ${result.rows.length} recetas en total`);
    return result.rows;
  }

  static async findById(id) {
    console.log('🔍 Recipe.findById - Buscando receta por ID:', id);
    const result = await pool.query(
      `SELECT r.*, u.name as author_name 
       FROM recipes r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.id = $1`,
      [id]
    );
    
    if (result.rows[0]) {
      console.log('✅ Receta encontrada:', result.rows[0].title);
    } else {
      console.log('❌ Receta no encontrada');
    }
    
    return result.rows[0];
  }

  static async update(id, recipeData) {
    console.log('✏️ Recipe.update - Actualizando receta:', id);
    console.log('📝 Datos de actualización:', recipeData);
    
    const { title, description, ingredients, instructions, prep_time_minutes, servings } = recipeData;
    
    // ✅ CORREGIDO: Usar los nombres reales de las columnas
    const result = await pool.query(
      `UPDATE recipes 
       SET title = $1, description = $2, ingredients = $3, instructions = $4, 
           prep_time_minutes = $5, servings = $6, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $7 
       RETURNING *`,
      [title, description, JSON.stringify(ingredients), JSON.stringify(instructions), 
       prep_time_minutes, servings, id]
    );
    
    console.log('✅ Receta actualizada exitosamente');
    return result.rows[0];
  }

  static async delete(id) {
    console.log('🗑️ Recipe.delete - Eliminando receta:', id);
    const result = await pool.query('DELETE FROM recipes WHERE id = $1 RETURNING id', [id]);
    console.log('✅ Receta eliminada exitosamente');
    return result.rows[0];
  }

  static async addToGroup(recipeId, groupId) {
    console.log('📁 Recipe.addToGroup - Añadiendo receta a grupo:', { recipeId, groupId });
    
    try {
        // Primero verificar si la relación ya existe
        const existingRelation = await pool.query(
            'SELECT 1 FROM recipe_groups WHERE recipe_id = $1 AND group_id = $2',
            [recipeId, groupId]
        );
        
        if (existingRelation.rows.length > 0) {
            console.log('ℹ️ La receta ya está en este grupo');
            return;
        }
        
        // Si no existe, crear la relación
        await pool.query(
            'INSERT INTO recipe_groups (recipe_id, group_id) VALUES ($1, $2)',
            [recipeId, groupId]
        );
        console.log('✅ Receta añadida al grupo exitosamente');
    } catch (error) {
        console.error('❌ Error en addToGroup:', error);
        
        // Si la tabla no existe, crearla
        if (error.code === '42P01') { // table doesn't exist
            console.log('📦 Tabla recipe_groups no existe, creándola...');
            await pool.query(`
                CREATE TABLE IF NOT EXISTS recipe_groups (
                    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
                    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY (recipe_id, group_id)
                )
            `);
            
            // Crear índices
            await pool.query(`
                CREATE INDEX IF NOT EXISTS idx_recipe_groups_group_id ON recipe_groups(group_id);
                CREATE INDEX IF NOT EXISTS idx_recipe_groups_recipe_id ON recipe_groups(recipe_id);
            `);
            
            // Intentar nuevamente la inserción
            await pool.query(
                'INSERT INTO recipe_groups (recipe_id, group_id) VALUES ($1, $2)',
                [recipeId, groupId]
            );
            console.log('✅ Receta añadida al grupo exitosamente');
        } else {
            throw error;
        }
    }
  }

  static async removeFromGroup(recipeId, groupId) {
    console.log('📤 Recipe.removeFromGroup - Eliminando receta del grupo:', { recipeId, groupId });
    await pool.query(
      'DELETE FROM recipe_groups WHERE recipe_id = $1 AND group_id = $2',
      [recipeId, groupId]
    );
    console.log('✅ Receta eliminada del grupo exitosamente');
  }

  static async findByGroup(groupId) {
    console.log('🔍 Recipe.findByGroup - Buscando recetas del grupo:', groupId);
    const result = await pool.query(
      `SELECT r.*, u.name as author_name 
       FROM recipes r 
       JOIN recipe_groups rg ON r.id = rg.recipe_id 
       JOIN users u ON r.user_id = u.id 
       WHERE rg.group_id = $1 
       ORDER BY r.created_at DESC`,
      [groupId]
    );
    console.log(`✅ Se encontraron ${result.rows.length} recetas en el grupo`);
    return result.rows;
  }

  // ✅ NUEVO MÉTODO: Obtener receta con información de grupos
  static async findByIdWithGroups(id) {
    console.log('🔍 Recipe.findByIdWithGroups - Buscando receta con grupos por ID:', id);
    
    const result = await pool.query(
      `SELECT r.*, 
              u.name as author_name,
              COALESCE(
                JSON_AGG(
                  DISTINCT JSONB_BUILD_OBJECT(
                    'id', g.id,
                    'name', g.name
                  )
                ) FILTER (WHERE g.id IS NOT NULL),
                '[]'
              ) as groups
       FROM recipes r 
       JOIN users u ON r.user_id = u.id 
       LEFT JOIN recipe_groups rg ON r.id = rg.recipe_id 
       LEFT JOIN groups g ON rg.group_id = g.id 
       WHERE r.id = $1
       GROUP BY r.id, u.name`,
      [id]
    );
    
    if (result.rows[0]) {
      console.log('✅ Receta con grupos encontrada:', result.rows[0].title);
    }
    
    return result.rows[0];
  }
}

module.exports = Recipe;