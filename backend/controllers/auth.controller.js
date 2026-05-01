const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '12h',
  });
};

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, team } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const user = await User.create({ name, email, password, role, team });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      team: user.team, 
      requiresPasswordChange: user.requiresPasswordChange, // 🚀 ADD THIS LINE
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // req.user._id comes from your verifyToken middleware
    const user = await User.findById(req.user._id);

    // 1. Verify they know their current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ error: 'Incorrect current password.' });

    // 2. Update to the new password (the pre-save hook in User.js will hash it automatically!)
    user.password = newPassword;
    user.requiresPasswordChange = false; // Lift the restriction!
    await user.save();

    res.status(200).json({ 
      message: 'Password updated successfully.',
      requiresPasswordChange: false 
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser, changePassword};