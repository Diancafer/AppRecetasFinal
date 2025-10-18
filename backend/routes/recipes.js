const express = require('express');
const router = express.Router();
const { 
  createRecipe, 
  getUserRecipes, 
  getAllRecipes, 
  getRecipeById, 
  updateRecipe, 
  deleteRecipe 
} = require('../controllers/recipes');
const auth = require('../middleware/auth');

// ✅ CORREGIDO: Rutas actualizadas con nombres consistentes

// @route   GET /api/recipes
// @desc    Obtener todas las recetas (público)
// @access  Public
router.get('/', getAllRecipes);

// @route   GET /api/recipes/user
// @desc    Obtener recetas del usuario autenticado
// @access  Private
router.get('/user', auth, getUserRecipes);

// @route   GET /api/recipes/:id
// @desc    Obtener una receta por ID
// @access  Public
router.get('/:id', getRecipeById);

// @route   POST /api/recipes
// @desc    Crear una nueva receta
// @access  Private
router.post('/', auth, createRecipe);

// @route   PUT /api/recipes/:id
// @desc    Actualizar una receta por ID
// @access  Private (Solo propietario)
router.put('/:id', auth, updateRecipe);

// @route   DELETE /api/recipes/:id
// @desc    Eliminar una receta por ID
// @access  Private (Solo propietario)
router.delete('/:id', auth, deleteRecipe);
 
module.exports = router;