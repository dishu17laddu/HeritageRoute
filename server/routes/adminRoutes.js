
const express = require('express')
const User = require('../models/User')
const {
  verifyToken,
  verifyAdmin
} = require('../middleware/authMiddleware')

const router = express.Router()

// PROTECTED ADMIN DASHBOARD
router.get('/dashboard', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()

    res.json({
      success: true,
      message: 'Welcome to HeritageRoute Admin Panel',
      admin: {
        name: req.user.fullName,
        email: req.user.email
      },
      statistics: {
        totalUsers
      }
    })
  } catch (error) {
    console.error('Admin Dashboard Error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to load admin dashboard'
    })
  }
})

module.exports = router
