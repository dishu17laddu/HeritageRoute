
import { useState, useEffect } from 'react'
import './App.css'
import HeritageMap from './HeritageMap'
import LandmarkDetails from './LandmarkDetails'
import Login from './Login'
import AdminDashboard from './AdminDashboard'

const API = import.meta.env.VITE_API_URL || 'https://heritageroute.onrender.com/api'

function App() {
  const [heritagePlaces, setHeritagePlaces] = useState([])
  const [loadingPlaces, setLoadingPlaces] = useState(true)
  const [placesError, setPlacesError] = useState('')

  const [language, setLanguage] = useState(
    () => localStorage.getItem('heritageLanguage') || 'en'
  )

  const [selectedPlace, setSelectedPlace] = useState(null)
  const [showLogin, setShowLogin] = useState(false)
  const [showAdminDashboard, setShowAdminDashboard] = useState(false)

  const isHindi = language === 'hi'

  const t = {
    home: isHindi ? 'होम' : 'Home',
    routes: isHindi ? 'ऐतिहासिक स्थल' : 'Explore Routes',
    about: isHindi ? 'हमारे बारे में' : 'About',
    login: isHindi ? 'लॉगिन' : 'Login',
    logout: isHindi ? 'लॉगआउट' : 'Logout',
    admin: isHindi ? 'एडमिन पैनल' : 'Admin Panel',
    welcome: isHindi ? 'स्वागत है' : 'Welcome',
    journey: isHindi
      ? 'आपकी विरासत यात्रा यहाँ से शुरू होती है'
      : 'YOUR HERITAGE JOURNEY STARTS HERE',
    loggedIn: isHindi
      ? 'आप सफलतापूर्वक HeritageRoute में लॉगिन हो गए हैं।'
      : 'You are successfully logged in to HeritageRoute.',
    administrator: isHindi ? 'प्रशासक' : 'Administrator',
    explorer: isHindi ? 'विरासत खोजकर्ता' : 'Heritage Explorer',
    start: isHindi ? 'खोज शुरू करें' : 'Start Exploring',
    tagline: isHindi
      ? 'अतीत की कहानियों को जानें'
      : 'DISCOVER THE STORIES OF THE PAST',
    heroDescription: isHindi
      ? 'भारत के अद्भुत ऐतिहासिक स्थलों, कहानियों और सांस्कृतिक धरोहरों की यात्रा करें।'
      : "Travel through time and discover India's incredible historical places, stories and cultural treasures.",
    explore: isHindi ? 'विरासत देखें' : 'Explore Heritage',
    routeTitle: isHindi
      ? 'ऐतिहासिक स्थलों की खोज करें'
      : 'Explore Heritage Routes',
    routeDescription: isHindi
      ? 'ऐतिहासिक स्थानों और उनकी अद्भुत कहानियों को जानें।'
      : 'Discover historical places and their amazing stories.',
    loading: isHindi
      ? 'ऐतिहासिक स्थल लोड हो रहे हैं...'
      : 'Loading heritage landmarks...',
    retry: isHindi ? 'दोबारा प्रयास करें' : 'Try Again',
    empty: isHindi
      ? 'अभी कोई ऐतिहासिक स्थल उपलब्ध नहीं है।'
      : 'No  available yet.',
    more: isHindi ? 'और जानें' : 'Explore More',
    mapTitle: isHindi ? 'विरासत मानचित्र देखें' : 'Explore Heritage Map',
    mapDescription: isHindi
      ? 'भारत के प्रसिद्ध ऐतिहासिक स्थानों को खोजें।'
      : 'Find famous historical places across India.',
    coordinates: isHindi
      ? 'कुछ स्थलों को मानचित्र पर दिखाने के लिए उनके निर्देशांक जोड़ने होंगे।'
      : 'Some landmarks need coordinates before they can appear on the map.',
    aboutTitle: isHindi
      ? 'HeritageRoute के बारे में'
      : 'About HeritageRoute',
    aboutDescription: isHindi
      ? 'हमारा प्लेटफॉर्म डिजिटल कहानी और इंटरैक्टिव अनुभवों के माध्यम से ऐतिहासिक स्थानों को जानने में मदद करता है।'
      : 'Our platform helps visitors discover historical places through digital storytelling and interactive experiences.',
    footerText: isHindi
      ? 'भारत की विरासत को जानें और उसकी कहानियों का अनुभव करें।'
      : 'Discover India’s heritage and experience the stories behind its historic places.',
    quickLinks: isHindi ? 'क्विक लिंक्स' : 'Quick Links',
    contact: isHindi ? 'हमारा उद्देश्य' : 'Our Mission',
    copyright: isHindi
      ? 'सर्वाधिकार सुरक्षित।'
      : 'All Rights Reserved.'
  }

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('heritageUser')
      const token = localStorage.getItem('heritageToken')
      return savedUser && token ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  const changeLanguage = (newLanguage) => {
    setLanguage(newLanguage)
    localStorage.setItem('heritageLanguage', newLanguage)
  }

  const fetchLandmarks = async () => {
    try {
      setLoadingPlaces(true)

      const response = await fetch(`${API}/landmarks`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to load landmarks')
      }

      const formattedPlaces = (data.landmarks || []).map((landmark) => {
        const latitude = Number(landmark.latitude)
        const longitude = Number(landmark.longitude)

        const hasValidCoordinates =
          landmark.latitude !== null &&
          landmark.latitude !== undefined &&
          landmark.longitude !== null &&
          landmark.longitude !== undefined &&
          Number.isFinite(latitude) &&
          Number.isFinite(longitude) &&
          latitude >= -90 &&
          latitude <= 90 &&
          longitude >= -180 &&
          longitude <= 180

        return {
          ...landmark,
          history: landmark.history || '',
          architecture: landmark.architecture || '',
          facts: Array.isArray(landmark.facts) ? landmark.facts : [],
          position: hasValidCoordinates
            ? [latitude, longitude]
            : null
        }
      })

      setHeritagePlaces(formattedPlaces)
      setPlacesError('')
    } catch (error) {
      setPlacesError(error.message || 'Unable to connect to server')
    } finally {
      setLoadingPlaces(false)
    }
  }

  useEffect(() => {
    fetchLandmarks()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('heritageToken')
    localStorage.removeItem('heritageUser')
    setCurrentUser(null)
    setSelectedPlace(null)
    setShowLogin(false)
    setShowAdminDashboard(false)
  }

  const handleSelectPlace = (place) => {
    setSelectedPlace(place)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (showAdminDashboard && currentUser?.role === 'admin') {
    return (
      <AdminDashboard
        user={currentUser}
        onBack={() => {
          setShowAdminDashboard(false)
          fetchLandmarks()
        }}
      />
    )
  }

  if (selectedPlace) {
    return (
      <LandmarkDetails
        place={selectedPlace}
        onBack={() => setSelectedPlace(null)}
        language={isHindi ? 'hi-IN' : 'en-IN'}
        onLanguageChange={(value) =>
          changeLanguage(value === 'hi-IN' ? 'hi' : 'en')
        }
      />
    )
  }

  if (showLogin) {
    return (
      <Login
        onBack={() => setShowLogin(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user)
          setShowLogin(false)
        }}
      />
    )
  }

  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">
        <h2>
          Heritage<span>Route</span>
        </h2>

        <div className="nav-links">
          <a href="#home">{t.home}</a>
          <a href="#routes">{t.routes}</a>
          <a href="#about">{t.about}</a>

          <select
            className="language-selector"
            value={language}
            onChange={(e) => changeLanguage(e.target.value)}
            aria-label="Select website language"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
          </select>

          {currentUser ? (
            <>
              <span>
                {t.welcome}, {currentUser.fullName}
              </span>

              {currentUser.role === 'admin' && (
                <button onClick={() => setShowAdminDashboard(true)}>
                  {t.admin}
                </button>
              )}

              <button onClick={handleLogout}>
                {t.logout}
              </button>
            </>
          ) : (
            <button onClick={() => setShowLogin(true)}>
              {t.login}
            </button>
          )}
        </div>
      </nav>

      {/* User Dashboard */}
      {currentUser && (
        <section className="user-dashboard">
          <p className="tagline">{t.journey}</p>

          <h1>
            {t.welcome}, {currentUser.fullName}!
          </h1>

          <p>{t.loggedIn}</p>

          <div className="user-profile-card">
            <div className="profile-icon">👤</div>
            <h2>{currentUser.fullName}</h2>
            <p>{currentUser.email}</p>

            <span>
              {currentUser.role === 'admin'
                ? t.administrator
                : t.explorer}
            </span>
          </div>

          <button
            className="explore-btn"
            onClick={() => {
              document.getElementById('routes')?.scrollIntoView({
                behavior: 'smooth'
              })
            }}
          >
            {t.start}
          </button>
        </section>
      )}

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <p className="tagline">{t.tagline}</p>

        <h1>
          {isHindi ? (
            <>
              इतिहास को जानें।
              <br />
              विरासत का अनुभव करें।
            </>
          ) : (
            <>
              Explore History.
              <br />
              Experience Heritage.
            </>
          )}
        </h1>

        <p className="hero-description">
          {t.heroDescription}
        </p>

        <button
          className="explore-btn"
          onClick={() => {
            document.getElementById('routes')?.scrollIntoView({
              behavior: 'smooth'
            })
          }}
        >
          {t.explore}
        </button>
      </section>

      {/* Heritage Routes Section */}
      <section className="routes-section" id="routes">
        <h2>{t.routeTitle}</h2>
        <p>{t.routeDescription}</p>

        {loadingPlaces && <p>{t.loading}</p>}

        {placesError && (
          <div className="places-error">
            <p>{placesError}</p>
            <button onClick={fetchLandmarks}>
              {t.retry}
            </button>
          </div>
        )}

        {!loadingPlaces &&
          !placesError &&
          heritagePlaces.length === 0 && (
            <p>{t.empty}</p>
          )}

        {!loadingPlaces && !placesError && (
          <div className="heritage-grid">
            {heritagePlaces.map((place) => (
              <div
                className="heritage-card"
                key={place._id || place.name}
              >
                {place.image && (
                  <img src={place.image} alt={place.name} />
                )}

                <div className="card-content">
                  <span>{place.location}</span>
                  <h3>{place.name}</h3>

                  <p>
                    {isHindi
                      ? (place.descriptionHindi || place.description)
                      : place.description}
                  </p>

                  <button onClick={() => handleSelectPlace(place)}>
                    {t.more}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Heritage Map */}
        <div className="map-heading">
          <h2>{t.mapTitle}</h2>
          <p>{t.mapDescription}</p>
        </div>

        {!loadingPlaces &&
          !placesError &&
          heritagePlaces.length > 0 && (
            <HeritageMap
              places={heritagePlaces.filter(
                (place) => place.position !== null
              )}
              onSelectPlace={handleSelectPlace}
            />
          )}

        {!loadingPlaces &&
          !placesError &&
          heritagePlaces.some(
            (place) => place.position === null
          ) && (
            <p>{t.coordinates}</p>
          )}
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <h2>{t.aboutTitle}</h2>
        <p>{t.aboutDescription}</p>
      </section>

      {/* Professional Footer */}
      <footer className="footer">
        <div className="footer-content">

          <div className="footer-brand">
            <h2>
              Heritage<span>Route</span>
            </h2>
            <p>{t.footerText}</p>
          </div>

          <div className="footer-links">
            <h3>{t.quickLinks}</h3>
            <a href="#home">{t.home}</a>
            <a href="#routes">{t.routes}</a>
            <a href="#about">{t.about}</a>
          </div>

          <div className="footer-mission">
            <h3>{t.contact}</h3>
            <p>
              {isHindi
                ? 'डिजिटल तकनीक के माध्यम से भारत की ऐतिहासिक और सांस्कृतिक धरोहर को सभी तक पहुँचाना।'
                : 'Making India’s historical and cultural heritage accessible through digital technology.'}
            </p>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} HeritageRoute. {t.copyright}
          </p>
        </div>
      </footer>

    </div>
  )
}

export default App
