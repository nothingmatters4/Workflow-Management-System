const express = require('express');
const router = express.Router();
// 1. Add changePassword to the import
const { registerUser, loginUser, changePassword } = require('../controllers/auth.controller'); 
// 2. Import your token verifier (Make sure the path matches your actual middleware folder!)
const { verifyToken } = require('../middlewares/auth'); 

router.post('/register', registerUser);
router.post('/login', loginUser);

// 3. 🚀 ADD THIS NEW ROUTE
router.patch('/change-password', verifyToken, changePassword);

module.exports = router;