
const mongoose = require('mongoose')

const landmarkSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    descriptionHindi: {
      type: String,
      default: ''
    },

    image: {
      type: String,
      default: ''
    },

    history: {
      type: String,
      required: true
    },

    historyHindi: {
      type: String,
      default: ''
    },

    architecture: {
      type: String,
      default: ''
    },

    architectureHindi: {
      type: String,
      default: ''
    },

    facts: {
      type: [String],
      default: []
    },

    factsHindi: {
      type: [String],
      default: []
    },

    timeline: {
      type: [
        {
          year: {
            type: String,
            required: true
          },
          title: {
            type: String,
            required: true
          },
          description: {
            type: String,
            required: true
          },
          titleHindi: {
            type: String,
            default: ''
          },
          descriptionHindi: {
            type: String,
            default: ''
          }
        }
      ],
      default: []
    },

    latitude: {
      type: Number,
      default: null
    },

    longitude: {
      type: Number,
      default: null
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
)

const Landmark = mongoose.model('Landmark', landmarkSchema)

module.exports = Landmark
