const express = require('express');
const router = express.Router();
const { updateProfile, deleteAccount } = require('../controllers/userController');
const auth = require('../middleware/auth');

router.put('/profile', auth, updateProfile);
router.delete('/profile', auth, deleteAccount);

module.exports = router;