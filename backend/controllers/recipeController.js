const Recipe = require('../models/Recipe');

/**
 * @desc Obtener todas las recetas (Feed público)
 * @route GET /api/recipes
 * @access Public
 */
exports.getAllRecipes = async (req, res) => {
    try {
        console.log('📋 Obteniendo todas las recetas...');
        const recipes = await Recipe.findAll();
        
        res.json({
            success: true,
            message: 'Recetas obtenidas exitosamente',
            count: recipes.length,
            recipes
        });
    } catch (error) {
        console.error('❌ Error al obtener todas las recetas:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener las recetas' });
    }
};

/**
 * @desc Obtener una receta por ID
 * @route GET /api/recipes/:id
 * @access Public
 */
exports.getRecipeById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`🔍 Buscando receta por ID: ${id}`);
        const recipe = await Recipe.findById(id);

        if (!recipe) {
            console.log('❌ Receta no encontrada');
            return res.status(404).json({ error: 'Receta no encontrada' });
        }

        res.json({
            success: true,
            message: 'Receta obtenida exitosamente',
            recipe
        });
    } catch (error) {
        console.error('❌ Error al obtener receta por ID:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener la receta' });
    }
};

/**
 * @desc Obtener recetas del usuario autenticado
 * @route GET /api/recipes/user
 * @access Private
 */
exports.getUserRecipes = async (req, res) => {
    try {
        const userId = req.user.id;
        console.log(`🔍 Buscando recetas del usuario: ${userId}`);
        
        const recipes = await Recipe.findByUserId(userId);

        res.json({
            success: true,
            message: 'Tus recetas personales obtenidas exitosamente',
            count: recipes.length,
            recipes
        });
    } catch (error) {
        console.error('❌ Error al obtener recetas del usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener tus recetas' });
    }
};

/**
 * @desc Crear una nueva receta
 * @route POST /api/recipes
 * @access Private
 */
exports.createRecipe = async (req, res) => {
    try {
        // ✅ CORREGIDO: Añadir groupIds a los parámetros recibidos
        const { title, description, ingredients, instructions, prep_time, servings, groupIds } = req.body;
        
        console.log('➕ Creando receta - Datos recibidos:', req.body);
        console.log('👤 Usuario autenticado:', req.user);

        // 1. Validación básica
        if (!title || !ingredients || !instructions || !req.user || !req.user.id) {
            return res.status(400).json({ 
                error: 'Faltan campos obligatorios: título, ingredientes, instrucciones. Asegúrate de estar autenticado.' 
            });
        }
        
        // 2. Verificar si ya existe una receta con el mismo título para este usuario
        const existingRecipe = await Recipe.findByTitleAndUser(title, req.user.id);
        if (existingRecipe) {
            return res.status(400).json({ 
                error: 'Ya tienes una receta con ese nombre. Usa un título diferente.' 
            });
        }

        // 3. Crear la receta
        const recipeData = {
            title,
            description: description || '',
            ingredients,
            instructions,
            prep_time_minutes: prep_time || null,
            servings: servings || null,
            user_id: req.user.id
        };

        console.log('📤 Enviando datos a Recipe.create:', recipeData);
        const newRecipe = await Recipe.create(recipeData);

        // ✅ CORRECCIÓN CRÍTICA: Asociar la receta a los grupos si se proporcionan groupIds
        // 🔍 AÑADIR LOGS DE DEBUG PARA VER SI ENTRA EN ESTA SECCIÓN
        console.log('🔍 VERIFICANDO GROUPIDS EN createRecipe:', {
            groupIds,
            type: typeof groupIds,
            isArray: Array.isArray(groupIds),
            length: groupIds ? groupIds.length : 0
        });

        if (groupIds && Array.isArray(groupIds) && groupIds.length > 0) {
            console.log(`📁 ASOCIANDO RECETA A ${groupIds.length} GRUPOS:`, groupIds);
            for (const groupId of groupIds) {
                try {
                    console.log(`🔄 Intentando asociar receta ${newRecipe.id} al grupo ${groupId}`);
                    await Recipe.addToGroup(newRecipe.id, groupId);
                    console.log(`✅ Receta asociada al grupo ${groupId}`);
                } catch (error) {
                    console.error(`❌ Error al asociar receta al grupo ${groupId}:`, error);
                    // Continuamos con los demás grupos aunque falle uno
                }
            }
        } else {
            console.log('📁 No se proporcionaron grupos para asociar la receta o groupIds no es un array');
        }

        console.log('✅ Receta creada exitosamente:', newRecipe);
        res.status(201).json({
            success: true,
            message: 'Receta creada exitosamente',
            recipe: newRecipe
        });

    } catch (error) {
        console.error('❌ Error al crear la receta:', error);
        res.status(500).json({ error: 'Error interno del servidor al crear la receta' });
    }
};

/**
 * @desc Actualizar una receta por ID
 * @route PUT /api/recipes/:id
 * @access Private (Solo el propietario)
 */
exports.updateRecipe = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        console.log(`✏️ Actualizando receta: ${id} por usuario: ${userId}`);
        console.log('📝 Datos de actualización:', req.body);

        // 1. Verificar si la receta existe y si pertenece al usuario
        const recipe = await Recipe.findById(id);

        if (!recipe) {
            console.log('❌ Receta no encontrada');
            return res.status(404).json({ error: 'Receta no encontrada' });
        }

        // 2. Control de autoría
        if (String(recipe.user_id) !== String(userId)) {
            console.log('❌ Sin permisos para actualizar receta');
            return res.status(403).json({ error: 'No tienes permiso para actualizar esta receta' });
        }

        // 3. Preparar los datos de actualización
        const { title, description, ingredients, instructions, prep_time, servings, groupIds } = req.body;
        const updateData = {
            title,
            description,
            ingredients,
            instructions,
            prep_time_minutes: prep_time,
            servings
        };

        // Eliminar campos undefined
        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });

        if (Object.keys(updateData).length === 0) {
            console.log('❌ No hay campos para actualizar');
            return res.status(400).json({ error: 'No se proporcionaron campos para actualizar' });
        }

        console.log('📤 Actualizando receta con:', updateData);
        const updatedRecipe = await Recipe.update(id, updateData);

        // ✅ CORRECCIÓN CRÍTICA: Actualizar también las asociaciones de grupos
        // 🔍 AÑADIR LOGS DE DEBUG PARA VER SI ENTRA EN ESTA SECCIÓN
        console.log('🔍 VERIFICANDO GROUPIDS EN updateRecipe:', {
            groupIds,
            type: typeof groupIds,
            isArray: Array.isArray(groupIds),
            length: groupIds ? groupIds.length : 0
        });

        if (groupIds && Array.isArray(groupIds)) {
            console.log(`🔄 ACTUALIZANDO GRUPOS DE LA RECETA: ${groupIds.length} grupos`);
            
            // Primero eliminar todas las asociaciones existentes
            console.log('🗑️ Eliminando asociaciones existentes...');
            const currentGroups = await Recipe.findByGroup(id);
            for (const group of currentGroups) {
                await Recipe.removeFromGroup(id, group.id);
            }
            
            // Luego agregar las nuevas asociaciones
            for (const groupId of groupIds) {
                try {
                    console.log(`🔄 Intentando asociar receta ${id} al grupo ${groupId}`);
                    await Recipe.addToGroup(id, groupId);
                    console.log(`✅ Receta asociada al grupo ${groupId}`);
                } catch (error) {
                    console.error(`❌ Error al asociar receta al grupo ${groupId}:`, error);
                }
            }
        }

        console.log('✅ Receta actualizada exitosamente');
        res.json({
            success: true,
            message: 'Receta actualizada exitosamente',
            recipe: updatedRecipe
        });

    } catch (error) {
        console.error('❌ Error al actualizar la receta:', error);
        res.status(500).json({ error: 'Error interno del servidor al actualizar la receta' });
    }
};

/**
 * @desc Eliminar una receta por ID
 * @route DELETE /api/recipes/:id
 * @access Private (Solo el propietario)
 */
exports.deleteRecipe = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        console.log(`🗑️ Eliminando receta: ${id} por usuario: ${userId}`);

        // 1. Verificar si la receta existe y si pertenece al usuario
        const recipe = await Recipe.findById(id);

        if (!recipe) {
            console.log('❌ Receta no encontrada');
            return res.status(404).json({ error: 'Receta no encontrada' });
        }

        // 2. Control de autoría
        if (String(recipe.user_id) !== String(userId)) {
            console.log('❌ Sin permisos para eliminar receta');
            return res.status(403).json({ error: 'No tienes permiso para eliminar esta receta' });
        }

        // 3. Eliminar
        console.log('🗑️ Ejecutando Recipe.delete...');
        await Recipe.delete(id);

        console.log('✅ Receta eliminada exitosamente');
        res.json({ 
            success: true,
            message: 'Receta eliminada exitosamente' 
        });

    } catch (error) {
        console.error('❌ Error al eliminar la receta:', error);
        res.status(500).json({ error: 'Error interno del servidor al eliminar la receta' });
    }
};