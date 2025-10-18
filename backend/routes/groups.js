const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groups');
const authMiddleware = require('../middleware/auth');

// --- Rutas Públicas (Descubrimiento de Grupos) ---

// @route   GET /api/groups
// @desc    Obtener todos los grupos (para el feed de descubrimiento)
// @access  Public
router.get('/', groupController.getAllGroups);

// @route   GET /api/groups/:groupId
// @desc    Obtener un grupo específico por ID
// @access  Public
router.get('/:groupId', groupController.getGroupById);

// @route   GET /api/groups/:groupId/members
// @desc    Obtener la lista de miembros de un grupo
// @access  Public
router.get('/:groupId/members', groupController.getGroupMembers);

// ✅ NUEVA RUTA: Obtener recetas de un grupo específico
// @route   GET /api/groups/:groupId/recipes
// @desc    Obtener recetas de un grupo específico
// @access  Public
router.get('/:groupId/recipes', groupController.getGroupRecipes);

// --- Rutas Privadas (Requieren autenticación) ---
// Se aplica el middleware de autenticación a todas las rutas que siguen.
router.use(authMiddleware);

// @route   POST /api/groups
// @desc    Crear un nuevo grupo (y el creador se añade automáticamente)
// @access  Private
router.post('/', groupController.createGroup);

// @route   PUT /api/groups/:groupId
// @desc    Actualizar la información del grupo (Solo propietario)
// @access  Private
router.put('/:groupId', groupController.updateGroup);

// @route   DELETE /api/groups/:groupId
// @desc    Eliminar un grupo (Solo propietario)
// @access  Private
router.delete('/:groupId', groupController.deleteGroup);

// @route   GET /api/groups/user
// @desc    Obtener todos los grupos a los que pertenece el usuario autenticado
// @access  Private
router.get('/user', groupController.getUserGroups);

// @route   POST /api/groups/:groupId/join
// @desc    Añadir al usuario autenticado como miembro del grupo
// @access  Private
router.post('/:groupId/join', groupController.addMember);

// @route   POST /api/groups/:groupId/leave
// @desc    Quitar al usuario autenticado del grupo (Salir)
// @access  Private
router.post('/:groupId/leave', groupController.removeMember);

module.exports = router;