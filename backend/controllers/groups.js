const Group = require('../models/Group');

// --- Lógica de Grupos (CRUD) ---

/**
 * @desc Obtener todos los grupos (público)
 * @route GET /api/groups
 * @access Public
 */
exports.getAllGroups = async (req, res) => {
    try {
        console.log('📁 Obteniendo todos los grupos...');
        const groups = await Group.findAll();
        console.log(`✅ Se encontraron ${groups.length} grupos`);
        
        res.json({
            success: true,
            count: groups.length,
            groups
        });
    } catch (error) {
        console.error('❌ Error al obtener todos los grupos:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * @desc Obtener un grupo por ID
 * @route GET /api/groups/:groupId
 * @access Public
 */
exports.getGroupById = async (req, res) => {
    try {
        const { groupId } = req.params;
        console.log(`🔍 Buscando grupo por ID: ${groupId}`);
        
        const group = await Group.findById(groupId);

        if (!group) {
            console.log('❌ Grupo no encontrado');
            return res.status(404).json({ error: 'Grupo no encontrado' });
        }
        
        console.log('✅ Grupo encontrado:', group.name);
        res.json({ success: true, group });
        
    } catch (error) {
        console.error('❌ Error al obtener grupo por ID:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * @desc Crear un nuevo grupo
 * @route POST /api/groups
 * @access Private
 */
exports.createGroup = async (req, res) => {
    try {
        console.log('➕ Creando grupo - Datos recibidos:', req.body);
        console.log('👤 Usuario autenticado:', req.user);

        const { name, description } = req.body;
        const owner_id = req.user.id;

        if (!name) {
            console.log('❌ Nombre del grupo faltante');
            return res.status(400).json({ error: 'El nombre del grupo es requerido' });
        }

        if (!owner_id) {
            console.log('❌ Usuario no autenticado');
            return res.status(400).json({ error: 'Usuario no autenticado' });
        }

        console.log('📤 Enviando datos a Group.create:', { name, description, owner_id });
        
        const newGroup = await Group.create({ name, description, owner_id });

        console.log('✅ Grupo creado exitosamente:', newGroup);

        res.status(201).json({
            success: true,
            message: 'Grupo creado exitosamente',
            group: newGroup
        });
        
    } catch (error) {
        console.error('❌ Error al crear grupo:', error);
        res.status(500).json({ error: 'Error interno del servidor al crear el grupo' });
    }
};

/**
 * @desc Actualizar información de un grupo
 * @route PUT /api/groups/:groupId
 * @access Private (Solo propietario)
 */
exports.updateGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.user.id;
        const { name, description } = req.body;

        console.log(`✏️ Actualizando grupo: ${groupId} por usuario: ${userId}`);
        console.log('📝 Datos de actualización:', { name, description });

        const group = await Group.findById(groupId);
        
        if (!group) {
            console.log('❌ Grupo no encontrado');
            return res.status(404).json({ error: 'Grupo no encontrado' });
        }

        // Control de autoría
        if (String(group.owner_id) !== String(userId)) {
            console.log('❌ Sin permisos para actualizar grupo');
            return res.status(403).json({ error: 'No tienes permiso para actualizar este grupo' });
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (description !== undefined) updateData.description = description;

        if (Object.keys(updateData).length === 0) {
            console.log('❌ No hay campos para actualizar');
            return res.status(400).json({ error: 'No se proporcionaron campos para actualizar' });
        }

        console.log('📤 Actualizando grupo con:', updateData);
        const updatedGroup = await Group.update(groupId, updateData);

        console.log('✅ Grupo actualizado exitosamente');
        res.json({
            success: true,
            message: 'Grupo actualizado exitosamente',
            group: updatedGroup
        });
        
    } catch (error) {
        console.error('❌ Error al actualizar grupo:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * @desc Eliminar un grupo
 * @route DELETE /api/groups/:groupId
 * @access Private (Solo propietario)
 */
exports.deleteGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.user.id;

        console.log(`🗑️ Eliminando grupo: ${groupId} por usuario: ${userId}`);

        const group = await Group.findById(groupId);

        if (!group) {
            console.log('❌ Grupo no encontrado');
            return res.status(404).json({ error: 'Grupo no encontrado' });
        }

        // Control de autoría
        if (String(group.owner_id) !== String(userId)) {
            console.log('❌ Sin permisos para eliminar grupo');
            return res.status(403).json({ error: 'No tienes permiso para eliminar este grupo' });
        }

        console.log('🗑️ Ejecutando Group.delete...');
        await Group.delete(groupId);

        console.log('✅ Grupo eliminado exitosamente');
        res.json({ success: true, message: 'Grupo eliminado exitosamente' });
        
    } catch (error) {
        console.error('❌ Error al eliminar grupo:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

// --- Lógica de Membresía ---

/**
 * @desc Obtener grupos del usuario
 * @route GET /api/groups/user
 * @access Private
 */
exports.getUserGroups = async (req, res) => {
    try {
        const userId = req.user.id;
        console.log(`👤 Obteniendo grupos del usuario: ${userId}`);
        
        const groups = await Group.findGroupsByUserId(userId);
        console.log(`✅ Se encontraron ${groups.length} grupos para el usuario`);
        
        res.json({
            success: true,
            message: 'Tus grupos obtenidos exitosamente',
            count: groups.length,
            groups
        });
        
    } catch (error) {
        console.error('❌ Error al obtener grupos del usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * @desc Obtener miembros de un grupo
 * @route GET /api/groups/:groupId/members
 * @access Public (Permitimos que cualquiera vea quién está en el grupo si conoce el ID)
 */
exports.getGroupMembers = async (req, res) => {
    try {
        const { groupId } = req.params;
        console.log(`👥 Obteniendo miembros del grupo: ${groupId}`);
        
        const members = await Group.getGroupMembers(groupId);

        if (!members || members.length === 0) {
            console.log('❌ No se encontraron miembros para el grupo');
            return res.status(404).json({ error: 'Grupo o miembros no encontrados' });
        }

        console.log(`✅ Se encontraron ${members.length} miembros`);
        res.json({
            success: true,
            count: members.length,
            members
        });
        
    } catch (error) {
        console.error('❌ Error al obtener miembros del grupo:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * @desc Añadir un miembro a un grupo
 * @route POST /api/groups/:groupId/join
 * @access Private
 */
exports.addMember = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.user.id;

        console.log(`👤 Uniendo usuario ${userId} al grupo ${groupId}`);

        const group = await Group.findById(groupId);
        if (!group) {
            console.log('❌ Grupo no encontrado');
            return res.status(404).json({ error: 'Grupo no encontrado' });
        }

        const isMember = await Group.isMember(groupId, userId);
        if (isMember) {
            console.log('❌ Usuario ya es miembro del grupo');
            return res.status(400).json({ error: 'Ya eres miembro de este grupo' });
        }

        console.log('➕ Añadiendo miembro al grupo...');
        await Group.addMember(groupId, userId);

        console.log('✅ Usuario unido al grupo exitosamente');
        res.json({ success: true, message: 'Unido al grupo exitosamente' });
        
    } catch (error) {
        console.error('❌ Error al añadir miembro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * @desc Eliminar un miembro de un grupo (Salir del grupo)
 * @route POST /api/groups/:groupId/leave
 * @access Private
 */
exports.removeMember = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.user.id;

        console.log(`👤 Saliendo usuario ${userId} del grupo ${groupId}`);

        const group = await Group.findById(groupId);
        if (!group) {
            console.log('❌ Grupo no encontrado');
            return res.status(404).json({ error: 'Grupo no encontrado' });
        }

        // Si el usuario es el propietario, no puede simplemente "salir", debe eliminar el grupo.
        if (String(group.owner_id) === String(userId)) {
            console.log('❌ Propietario intentando salir del grupo');
            return res.status(403).json({ error: 'El propietario no puede salir del grupo; debe eliminarlo' });
        }
        
        console.log('➖ Eliminando miembro del grupo...');
        const deleted = await Group.removeMember(groupId, userId);
        
        if (deleted) {
            console.log('✅ Usuario salió del grupo exitosamente');
            res.json({ success: true, message: 'Has salido del grupo exitosamente' });
        } else {
            console.log('❌ Usuario no era miembro del grupo');
            res.status(400).json({ error: 'No eras miembro de este grupo' });
        }
        
    } catch (error) {
        console.error('❌ Error al eliminar miembro:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};

/**
 * @desc Obtener recetas de un grupo específico
 * @route GET /api/groups/:groupId/recipes
 * @access Public
 */
exports.getGroupRecipes = async (req, res) => {
    try {
        const { groupId } = req.params;
        console.log(`🍳 Obteniendo recetas del grupo: ${groupId}`);
        
        // Verificar si el grupo existe
        const group = await Group.findById(groupId);
        if (!group) {
            console.log('❌ Grupo no encontrado');
            return res.status(404).json({ error: 'Grupo no encontrado' });
        }

        // Obtener recetas del grupo
        const recipes = await Group.getGroupRecipes(groupId);

        console.log(`✅ Se encontraron ${recipes.length} recetas en el grupo`);
        res.json({
            success: true,
            message: 'Recetas del grupo obtenidas exitosamente',
            count: recipes.length,
            recipes
        });
        
    } catch (error) {
        console.error('❌ Error al obtener recetas del grupo:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener las recetas del grupo' });
    }
};