
const express = require('express')
const mongoose = require('mongoose')
const Landmark = require('../models/Landmark')
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware')

const router = express.Router()

// Validate coordinates
const validCoordinates = (latitude, longitude) => {
  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}

// Validate timeline events
const validTimeline = (timeline) => {
  if (timeline === undefined) return true
  if (!Array.isArray(timeline)) return false

  return timeline.every((event) =>
    event &&
    typeof event.year === 'string' &&
    event.year.trim() !== '' &&
    typeof event.title === 'string' &&
    event.title.trim() !== '' &&
    typeof event.description === 'string' &&
    event.description.trim() !== ''
  )
}

// GET ALL LANDMARKS - PUBLIC ACCESS
router.get('/', async (req, res) => {
  try {
    const landmarks = await Landmark.find().sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: landmarks.length,
      landmarks
    })
  } catch (error) {
    console.error('Fetch landmarks error:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to fetch landmarks'
    })
  }
})

// ADD NEW LANDMARK - ADMIN ONLY
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const {
      name,
      location,
      description,
      descriptionHindi,
      history,
      historyHindi,
      image,
      architecture,
      architectureHindi,
      facts,
      factsHindi,
      timeline,
      latitude,
      longitude
    } = req.body

    if (!name || !location || !description || !history) {
      return res.status(400).json({
        success: false,
        message: 'Name, location, description and history are required'
      })
    }

    if (!validCoordinates(latitude, longitude)) {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required'
      })
    }

    if (!validTimeline(timeline)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timeline events'
      })
    }

    const landmark = await Landmark.create({
      name,
      location,
      description,
      descriptionHindi,
      history,
      historyHindi,
      image,
      architecture,
      architectureHindi,
      facts,
      factsHindi,
      timeline: timeline || [],
      latitude,
      longitude,
      createdBy: req.user._id
    })

    res.status(201).json({
      success: true,
      message: 'Landmark added successfully',
      landmark
    })
  } catch (error) {
    console.error('Add landmark error:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to add landmark'
    })
  }
})

// UPDATE LANDMARK - ADMIN ONLY
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid landmark ID'
      })
    }

    const {
      name,
      location,
      description,
      descriptionHindi,
      history,
      historyHindi,
      image,
      architecture,
      architectureHindi,
      facts,
      factsHindi,
      timeline,
      latitude,
      longitude
    } = req.body

    if (!name || !location || !description || !history) {
      return res.status(400).json({
        success: false,
        message: 'Name, location, description and history are required'
      })
    }

    if (!validCoordinates(latitude, longitude)) {
      return res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required'
      })
    }

    if (!validTimeline(timeline)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timeline events'
      })
    }

    const updateData = {
      name,
      location,
      description,
      descriptionHindi,
      history,
      historyHindi,
      image,
      architecture,
      architectureHindi,
      facts,
      factsHindi,
      latitude,
      longitude
    }

    if (timeline !== undefined) {
      updateData.timeline = timeline
    }

    const landmark = await Landmark.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!landmark) {
      return res.status(404).json({
        success: false,
        message: 'Landmark not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Landmark updated successfully',
      landmark
    })
  } catch (error) {
    console.error('Update landmark error:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to update landmark'
    })
  }
})

// DELETE LANDMARK - ADMIN ONLY
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid landmark ID'
      })
    }

    const landmark = await Landmark.findByIdAndDelete(req.params.id)

    if (!landmark) {
      return res.status(404).json({
        success: false,
        message: 'Landmark not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Landmark deleted successfully'
    })
  } catch (error) {
    console.error('Delete landmark error:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to delete landmark'
    })
  }
})

module.exports = router
