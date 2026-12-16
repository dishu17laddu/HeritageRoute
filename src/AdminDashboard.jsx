
import React, { useEffect, useState } from 'react'
import './AdminDashboard.css'

const API = import.meta.env.VITE_API_URL || 'https://heritageroute.onrender.com/api'

const emptyForm = {
  name: '',
  location: '',
  description: '',
  descriptionHindi: '',
  history: '',
  historyHindi: '',
  image: '',
  architecture: '',
  architectureHindi: '',
  facts: '',
  factsHindi: '',
  latitude: '',
  longitude: '',
  timeline: []
}

function AdminDashboard({ user, onBack }) {
  const [dashboard, setDashboard] = useState(null)
  const [landmarks, setLandmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('heritageToken')}`
  })

  const fetchData = async () => {
    try {
      const [dashboardRes, landmarksRes] = await Promise.all([
        fetch(`${API}/admin/dashboard`, { headers: getHeaders() }),
        fetch(`${API}/landmarks`, { headers: getHeaders() })
      ])

      const dashboardData = await dashboardRes.json()
      const landmarksData = await landmarksRes.json()

      if (!dashboardRes.ok) {
        throw new Error(dashboardData.message || 'Dashboard loading failed')
      }

      if (!landmarksRes.ok) {
        throw new Error(landmarksData.message || 'Landmark loading failed')
      }

      setDashboard(dashboardData)
      setLandmarks(landmarksData.landmarks || [])
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleTimelineChange = (index, field, value) => {
    setForm(prev => ({
      ...prev,
      timeline: prev.timeline.map((event, i) =>
        i === index ? { ...event, [field]: value } : event
      )
    }))
  }

  const addTimelineEvent = () => {
    setForm(prev => ({
      ...prev,
      timeline: [
        ...prev.timeline,
        {
          year: '',
          title: '',
          description: '',
          titleHindi: '',
          descriptionHindi: ''
        }
      ]
    }))
  }

  const removeTimelineEvent = (index) => {
    setForm(prev => ({
      ...prev,
      timeline: prev.timeline.filter((_, i) => i !== index)
    }))
  }

  // ADD / UPDATE LANDMARK
  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (saving) return

    const latitudeText = String(form.latitude ?? '').trim()
    const longitudeText = String(form.longitude ?? '').trim()

    const latitude = Number(latitudeText)
    const longitude = Number(longitudeText)

    if (
      latitudeText === '' ||
      longitudeText === '' ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      setMessage('Please enter valid latitude and longitude values.')
      return
    }

    const timeline = (form.timeline || []).map(event => ({
      year: String(event.year ?? '').trim(),
      title: String(event.title ?? '').trim(),
      description: String(event.description ?? '').trim(),
      titleHindi: String(event.titleHindi ?? '').trim(),
      descriptionHindi: String(event.descriptionHindi ?? '').trim()
    }))

    const invalidEvent = timeline.some(event =>
      !event.year || !event.title || !event.description
    )

    if (invalidEvent) {
      setMessage('Please complete all English fields in every timeline event.')
      return
    }

    try {
      setSaving(true)

      const token = localStorage.getItem('heritageToken')

      if (!token) {
        throw new Error('Please login again. Your session may have expired.')
      }

      const payload = {
        ...form,
        latitude,
        longitude,
        facts: String(form.facts || '')
          .split(',')
          .map(item => item.trim())
          .filter(Boolean),
        factsHindi: String(form.factsHindi || '')
          .split(',')
          .map(item => item.trim())
          .filter(Boolean),
        timeline
      }

      const url = editingId
        ? `${API}/landmarks/${editingId}`
        : `${API}/landmarks`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save landmark')
      }

      setMessage(
        data.message ||
        (editingId
          ? 'Landmark updated successfully!'
          : 'Landmark added successfully!')
      )

      setForm(emptyForm)
      setEditingId(null)

      await fetchData()
    } catch (err) {
      console.error('Landmark Save Error:', err)
      setMessage(err.message || 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  // EDIT LANDMARK
  const handleEdit = (landmark) => {
    setEditingId(landmark._id)

    setForm({
      name: landmark.name || '',
      location: landmark.location || '',
      description: landmark.description || '',
      descriptionHindi: landmark.descriptionHindi || '',
      history: landmark.history || '',
      historyHindi: landmark.historyHindi || '',
      image: landmark.image || '',
      architecture: landmark.architecture || '',
      architectureHindi: landmark.architectureHindi || '',
      facts: Array.isArray(landmark.facts)
        ? landmark.facts.join(', ')
        : landmark.facts || '',
      factsHindi: Array.isArray(landmark.factsHindi)
        ? landmark.factsHindi.join(', ')
        : landmark.factsHindi || '',
      latitude: landmark.latitude ?? '',
      longitude: landmark.longitude ?? '',
      timeline: Array.isArray(landmark.timeline)
        ? landmark.timeline.map(event => ({
            year: event.year || '',
            title: event.title || '',
            description: event.description || '',
            titleHindi: event.titleHindi || '',
            descriptionHindi: event.descriptionHindi || ''
          }))
        : []
    })

    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // DELETE LANDMARK
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this landmark?')) {
      return
    }

    try {
      const response = await fetch(`${API}/landmarks/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete landmark')
      }

      setMessage(data.message || 'Landmark deleted successfully.')
      await fetchData()
    } catch (err) {
      setMessage(err.message)
    }
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
    setMessage('')
  }

  if (loading) {
    return <div className="admin-loading">Loading Admin Dashboard...</div>
  }

  if (error) {
    return (
      <div className="admin-error">
        <h2>Unable to Load Dashboard</h2>
        <p>{error}</p>
        <button onClick={onBack}>Go Back</button>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>HeritageRoute</h1>
          <p>Admin Control Panel</p>
        </div>

        <button className="admin-back-btn" onClick={onBack}>
          Back to Website
        </button>
      </header>

      <main className="admin-main">
        <h2>
          Welcome, {dashboard?.admin?.name || user?.fullName || 'Admin'}!
        </h2>

        <p className="admin-subtitle">
          Manage your HeritageRoute platform from one place.
        </p>

        {/* ADMIN STATISTICS */}
        <div className="admin-stats">
          <div className="admin-stat-card">
            <span className="admin-stat-icon">👥</span>
            <h3>Total Registered Users</h3>
            <p>{dashboard?.statistics?.totalUsers ?? 0}</p>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-icon">🏛️</span>
            <h3>Total Landmarks</h3>
            <p>{landmarks.length}</p>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-icon">📊</span>
            <h3>Visitor Analytics</h3>
            <p>Coming Soon</p>
          </div>
        </div>

        {/* LANDMARK FORM */}
        <section className="landmark-manager">
          <h2>{editingId ? 'Edit Landmark' : 'Add New Landmark'}</h2>

          {message && (
            <p className="landmark-message" role="status">
              {message}
            </p>
          )}

          <form className="landmark-form" onSubmit={handleSubmit}>
            <h3>Basic Information</h3>

            <input
              name="name"
              placeholder="Landmark Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              name="location"
              placeholder="Location (City, State)"
              value={form.location}
              onChange={handleChange}
              required
            />

            <input
              name="image"
              placeholder="Image URL (optional)"
              value={form.image}
              onChange={handleChange}
            />

            <h3>English Content</h3>

            <textarea
              name="description"
              placeholder="English Short Description"
              value={form.description}
              onChange={handleChange}
              required
            />

            <textarea
              name="history"
              placeholder="English Historical Story"
              value={form.history}
              onChange={handleChange}
              required
            />

            <textarea
              name="architecture"
              placeholder="English Architecture Details (optional)"
              value={form.architecture}
              onChange={handleChange}
            />

            <textarea
              name="facts"
              placeholder="English Facts (separate with commas)"
              value={form.facts}
              onChange={handleChange}
            />

            <h3>Hindi Content (हिंदी जानकारी)</h3>

            <textarea
              name="descriptionHindi"
              placeholder="संक्षिप्त विवरण हिंदी में"
              value={form.descriptionHindi}
              onChange={handleChange}
            />

            <textarea
              name="historyHindi"
              placeholder="ऐतिहासिक कहानी हिंदी में"
              value={form.historyHindi}
              onChange={handleChange}
            />

            <textarea
              name="architectureHindi"
              placeholder="वास्तुकला की जानकारी हिंदी में"
              value={form.architectureHindi}
              onChange={handleChange}
            />

            <textarea
              name="factsHindi"
              placeholder="रोचक तथ्य हिंदी में (अल्पविराम से अलग करें)"
              value={form.factsHindi}
              onChange={handleChange}
            />

            <h3>Map Coordinates</h3>

            <input
              type="number"
              name="latitude"
              placeholder="Latitude"
              step="any"
              min="-90"
              max="90"
              value={form.latitude}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="longitude"
              placeholder="Longitude"
              step="any"
              min="-180"
              max="180"
              value={form.longitude}
              onChange={handleChange}
              required
            />

            {/* HISTORICAL TIMELINE MANAGER */}
            <section className="timeline-admin-section">
              <h3>Historical Timeline Events</h3>

              <p>
                Add important historical events in English and Hindi.
              </p>

              {form.timeline.map((event, index) => (
                <div className="timeline-admin-event" key={index}>
                  <h4>Timeline Event {index + 1}</h4>

                  <input
                    type="text"
                    placeholder="Year (e.g. 1632)"
                    value={event.year}
                    onChange={(e) =>
                      handleTimelineChange(index, 'year', e.target.value)
                    }
                    required
                  />

                  <input
                    type="text"
                    placeholder="Event Title (English)"
                    value={event.title}
                    onChange={(e) =>
                      handleTimelineChange(index, 'title', e.target.value)
                    }
                    required
                  />

                  <textarea
                    placeholder="Event Description (English)"
                    value={event.description}
                    onChange={(e) =>
                      handleTimelineChange(index, 'description', e.target.value)
                    }
                    required
                  />

                  <input
                    type="text"
                    placeholder="घटना का शीर्षक (हिंदी)"
                    value={event.titleHindi}
                    onChange={(e) =>
                      handleTimelineChange(index, 'titleHindi', e.target.value)
                    }
                  />

                  <textarea
                    placeholder="घटना का विवरण (हिंदी)"
                    value={event.descriptionHindi}
                    onChange={(e) =>
                      handleTimelineChange(index, 'descriptionHindi', e.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="timeline-remove-btn"
                    onClick={() => removeTimelineEvent(index)}
                  >
                    Remove Event
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="timeline-add-btn"
                onClick={addTimelineEvent}
              >
                + Add Timeline Event
              </button>
            </section>

            {/* FORM ACTIONS */}
            <div className="landmark-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Landmark'
                    : 'Add Landmark'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* LANDMARK LIST */}
        <section className="landmark-list">
          <h2>Manage Landmarks</h2>

          {landmarks.length === 0 ? (
            <p>No landmarks added yet. Add your first landmark above.</p>
          ) : (
            <div className="landmark-grid">
              {landmarks.map(landmark => (
                <article className="landmark-admin-card" key={landmark._id}>
                  {landmark.image && (
                    <img src={landmark.image} alt={landmark.name} />
                  )}

                  <div className="landmark-admin-content">
                    <h3>{landmark.name}</h3>
                    <p>📍 {landmark.location}</p>
                    <p>{landmark.description}</p>
                    <p>
                      📅 Timeline Events: {landmark.timeline?.length || 0}
                    </p>
                    <p>
                      🌐 Hindi Content: {landmark.historyHindi ? 'Added' : 'Not added'}
                    </p>

                    <div className="landmark-card-actions">
                      <button onClick={() => handleEdit(landmark)}>
                        Edit
                      </button>

                      <button onClick={() => handleDelete(landmark._id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ADMIN PROFILE */}
        <section className="admin-profile">
          <h2>Admin Profile</h2>
          <p>
            <strong>Name:</strong> {dashboard?.admin?.name}
          </p>
          <p>
            <strong>Email:</strong> {dashboard?.admin?.email}
          </p>
          <p>
            <strong>Role:</strong> Administrator
          </p>
        </section>
      </main>
    </div>
  )
}

export default AdminDashboard
