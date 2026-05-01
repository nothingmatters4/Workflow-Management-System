const User = require('../models/User'); // Adjust path to your User model
const bcrypt = require('bcryptjs');

// Get all users (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password'); // Don't send passwords!
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update user role or team
exports.updateUser = async (req, res) => {
  try {
    const { role, team } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id, 
      { role, team }, 
      { new: true }
    ).select('-password');

    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.provisionUser = async (req, res) => {
  try {
    const { name, email, role, team } = req.body;

    // 1. Check if email is already taken
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ error: 'A user with this email already exists.' });
    }

    const user = await User.create({
      name,
      email,
      role: role || 'Developer', 
      team: team || 'Unassigned',
      password: 'password123'
    });

    res.status(201).json({ 
      message: 'User provisioned successfully', 
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, team: user.team } 
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};