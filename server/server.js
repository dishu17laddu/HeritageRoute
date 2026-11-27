
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const authRoutes = require('./routes/authRoutes')
const adminRoutes = require('./routes/adminRoutes')
const landmarkRoutes = require('./routes/landmarkRoutes')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Main Route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'HeritageRoute Backend Server is Running!'
  })
})

// Database Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    database:
      mongoose.connection.readyState === 1
        ? 'Connected'
        : 'Disconnected'
  })
})

// Authentication Routes
app.use('/api/auth', authRoutes)

// Admin Routes
app.use('/api/admin', adminRoutes)

// Landmark Routes
app.use('/api/landmarks', landmarkRoutes)

// Start Server After Database Connection
const PORT = process.env.PORT || 5000

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('MongoDB Connected Successfully!')

    app.listen(PORT, () => {
      console.log(`HeritageRoute server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('MongoDB Connection Error:', error.message)
  }
}

startServer()
