const pool = require('../config/database');

class Group {
  static async create(groupData) {
    const { name, description, owner_id } = groupData;
    
    const result = await pool.query(
      'INSERT INTO groups (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, description, owner_id]
    );
    return result.rows[0];
  }

  static async findAll() {
    const result = await pool.query(
      `SELECT g.*, 
              u.name as owner_name,
              (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id = g.id) as member_count
       FROM groups g
       LEFT JOIN users u ON g.owner_id = u.id
       ORDER BY g.name`
    );
    return result.rows;
  }

  static async findByUser(userId) {
    const result = await pool.query(
      'SELECT * FROM groups WHERE owner_id = $1 ORDER BY name',
      [userId]
    );
    return result.rows;
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT * FROM groups WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async update(id, groupData) {
    const { name, description } = groupData;
    
    const result = await pool.query(
      'UPDATE groups SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [name, description, id]
    );
    return result.rows[0];
  }

  static async delete(id) {
    await pool.query('DELETE FROM groups WHERE id = $1', [id]);
  }

  static async findGroupsByUserId(userId) {
    const result = await pool.query(
      `SELECT g.*, 
              (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id = g.id) as member_count
       FROM groups g
       WHERE g.owner_id = $1
       ORDER BY g.name`,
      [userId]
    );
    return result.rows;
  }

  static async addMember(groupId, userId) {
    const result = await pool.query(
      'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) RETURNING *',
      [groupId, userId]
    );
    return result.rows[0];
  }

  static async removeMember(groupId, userId) {
    await pool.query(
      'DELETE FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, userId]
    );
  }

  static async isMember(groupId, userId) {
    const result = await pool.query(
      'SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2',
      [groupId, userId]
    );
    return result.rows.length > 0;
  }

  static async getGroupMembers(groupId) {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email 
       FROM users u 
       INNER JOIN group_members gm ON u.id = gm.user_id 
       WHERE gm.group_id = $1`,
      [groupId]
    );
    return result.rows;
  }

  static async getGroupRecipes(groupId) {
    console.log('🔍 Group.getGroupRecipes - Buscando recetas del grupo:', groupId);
    
    try {
      const result = await pool.query(
        `SELECT r.*, u.name as author_name 
         FROM recipes r 
         JOIN recipe_groups rg ON r.id = rg.recipe_id 
         JOIN users u ON r.user_id = u.id 
         WHERE rg.group_id = $1 
         ORDER BY r.title ASC`, // ✅ ORDEN ALFABÉTICO
        [groupId]
      );
      console.log(`✅ Se encontraron ${result.rows.length} recetas en el grupo`);
      return result.rows;
    } catch (error) {
      console.log('📦 Error al obtener recetas del grupo:', error.message);
      return [];
    }
  }
}

module.exports = Group;