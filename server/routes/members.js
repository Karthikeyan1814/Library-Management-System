const express = require('express');
const router = express.Router();
const Member = require('../models/Member');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Helper function to generate random credentials
const generateRandomCredentials = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let username = '';
  let password = '';
  for (let i = 0; i < 8; i++) {
    username += chars.charAt(Math.floor(Math.random() * chars.length));
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return { username, password };
};

// Get all members
router.get('/', async (req, res) => {
  try {
    const members = await Member.find();
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get a single member
router.get('/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a member
router.post('/', async (req, res) => {
  const { username, password } = generateRandomCredentials();
  
  const member = new Member({
    name: req.body.name,
    address: req.body.address,
    phone: req.body.phone,
    username,
    password
  });

  try {
    const newMember = await member.save();
    res.status(201).json({
      ...newMember.toObject(),
      generatedCredentials: { username, password }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update a member
router.patch('/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (req.body.name) member.name = req.body.name;
    if (req.body.address) member.address = req.body.address;
    if (req.body.phone) member.phone = req.body.phone;
    
    const updatedMember = await member.save();
    res.json(updatedMember);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a member
router.delete('/:id', async (req, res) => {
  try {
    await Member.findByIdAndDelete(req.params.id);
    res.json({ message: 'Member deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login route
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Find member by username
    const member = await Member.findOne({ username });
    if (!member) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // Check password
    if (member.password !== password) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: member._id,
        username: member.username,
        role: member.role 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      user: {
        _id: member._id,
        username: member.username,
        role: member.role,
        name: member.name
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;