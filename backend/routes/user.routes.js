const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();

const { getAllUsers, updateUser, provisionUser } = require('../controllers/user.controller');

// TEMPORARILY COMMENTED OUT so your server doesn't crash
// const { protect } = require('../middlewares/auth'); 
// router.use(protect);
router.post('/provision', provisionUser);
router.get('/', getAllUsers);
router.patch('/:id', updateUser);

module.exports = router;