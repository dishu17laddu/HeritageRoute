
import { useEffect, useRef, useState } from 'react'
import './App.css'

function LandmarkDetails({ place, onBack }) {
  const [showStory, setShowStory] = useState(false)
  const [language, setLanguage] = useState('en-IN')
  const [audioStatus, setAudioStatus] = useState('stopped')

  const utteranceRef = useRef(null)

  const isHindi = language === 'hi-IN'

  const facts = Array.isArray(place?.facts) ? place.facts : []
  const factsHindi = Array.isArray(place?.factsHindi)
    ? place.factsHindi
    : []

  const timeline = Array.isArray(place?.timeline)
    ? place.timeline
    : []

  const isSpeechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window

  // SELECT CONTENT ACCORDING TO LANGUAGE
  const getNarrationText = () => {
    if (isHindi) {
      const hindiFacts = factsHindi.filter(Boolean).join('। ')

      const hindiTimeline = timeline.map(event =>
        `${event.year}। ${event.titleHindi || ''}। ${event.descriptionHindi || ''}`
      ).filter(Boolean).join('। ')

      return [
        place.name,
        place.location,
        place.descriptionHindi,
        'इस ऐतिहासिक स्थल का इतिहास।',
        place.historyHindi,
        'इसकी वास्तुकला और महत्व।',
        place.architectureHindi,
        'कुछ रोचक तथ्य।',
        hindiFacts,
        'ऐतिहासिक समयरेखा।',
        hindiTimeline
      ].filter(Boolean).join('। ')
    }

    const englishTimeline = timeline.map(event =>
      `${event.year}. ${event.title}. ${event.description}`
    ).join('. ')

    return [
      place.name,
      place.location,
      place.description,
      'Discover its history.',
      place.history,
      'Architecture and significance.',
      place.architecture,
      'Interesting facts.',
      facts.join('. '),
      'Historical timeline.',
      englishTimeline
    ].filter(Boolean).join('. ')
  }

  const stopAudio = () => {
    if (isSpeechSupported) {
      window.speechSynthesis.cancel()
    }

    utteranceRef.current = null
    setAudioStatus('stopped')
  }

  const playAudio = () => {
    if (!isSpeechSupported) {
      setAudioStatus('unsupported')
      return
    }

    const text = getNarrationText()

    if (!text.trim()) {
      setAudioStatus('error')
      return
    }

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)

    utterance.lang = language
    utterance.rate = 0.85
    utterance.pitch = 1
    utterance.volume = 1

    // Prefer a Hindi voice when available
    const voices = window.speechSynthesis.getVoices()

    const preferredVoice = voices.find(voice =>
      voice.lang.toLowerCase().startsWith(isHindi ? 'hi' : 'en-in')
    )

    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    utterance.onstart = () => {
      setAudioStatus('playing')
    }

    utterance.onend = () => {
      setAudioStatus('stopped')
      utteranceRef.current = null
    }

    utterance.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setAudioStatus('error')
      }
      utteranceRef.current = null
    }

    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  const pauseAudio = () => {
    if (isSpeechSupported && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause()
      setAudioStatus('paused')
    }
  }

  const resumeAudio = () => {
    if (isSpeechSupported && window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
      setAudioStatus('playing')
    }
  }

  useEffect(() => {
    return () => {
      if (isSpeechSupported) {
        window.speechSynthesis.cancel()
      }
    }
  }, [place, isSpeechSupported])

  useEffect(() => {
    stopAudio()
    setShowStory(false)
  }, [place?._id, place?.name])

  if (!place) {
    return null
  }

  const displayedDescription = isHindi
    ? place.descriptionHindi
    : place.description

  const displayedHistory = isHindi
    ? place.historyHindi
    : place.history

  const displayedArchitecture = isHindi
    ? place.architectureHindi
    : place.architecture

  const displayedFacts = isHindi ? factsHindi : facts

  return (
    <div className="landmark-page">

      <button className="back-btn" onClick={onBack}>
        ← Back to Heritage Routes
      </button>

      <div className="landmark-hero">
        {place.image && (
          <img src={place.image} alt={place.name} />
        )}

        <div className="landmark-overlay">
          <span>{place.location}</span>
          <h1>{place.name}</h1>
          <p>{displayedDescription || (isHindi ? 'जानकारी जल्द उपलब्ध होगी।' : place.description)}</p>
        </div>
      </div>

      <div className="landmark-content">

        <h2>{isHindi ? 'इतिहास जानें' : 'Discover Its History'}</h2>
        <p>{displayedHistory || (isHindi ? 'ऐतिहासिक जानकारी जल्द उपलब्ध होगी।' : 'Historical information coming soon.')}</p>

        <h2>{isHindi ? 'वास्तुकला और महत्व' : 'Architecture & Significance'}</h2>
        <p>{displayedArchitecture || (isHindi ? 'वास्तुकला की जानकारी जल्द उपलब्ध होगी।' : 'Architecture details coming soon.')}</p>

        <h2>{isHindi ? 'रोचक तथ्य' : 'Interesting Facts'}</h2>

        {displayedFacts.length > 0 ? (
          <ul>
            {displayedFacts.map((fact, index) => (
              <li key={index}>{fact}</li>
            ))}
          </ul>
        ) : (
          <p>{isHindi ? 'रोचक तथ्य जल्द उपलब्ध होंगे।' : 'Interesting facts coming soon.'}</p>
        )}

        {/* BILINGUAL AUDIO GUIDE */}
        <section className="audio-guide-section">
          <span className="audio-guide-label">
            {isHindi ? 'सुनें और जानें' : 'LISTEN AND EXPLORE'}
          </span>

          <h2>
            {isHindi ? 'विरासत ऑडियो गाइड' : 'Heritage Audio Guide'}
          </h2>

          <p>
            {isHindi
              ? `${place.name} की कहानी अपनी पसंदीदा भाषा में सुनें।`
              : `Listen to the story of ${place.name} in your preferred language.`}
          </p>

          <div className="audio-language-select">
            <label htmlFor="audio-language">
              {isHindi ? 'भाषा चुनें:' : 'Select Language:'}
            </label>

            <select
              id="audio-language"
              value={language}
              onChange={(e) => {
                stopAudio()
                setLanguage(e.target.value)
              }}
            >
              <option value="en-IN">English</option>
              <option value="hi-IN">हिंदी</option>
            </select>
          </div>

          <div className="audio-controls">
            <button type="button" onClick={playAudio} disabled={audioStatus === 'playing'}>
              ▶ {isHindi ? 'चलाएं' : 'Play'}
            </button>

            <button type="button" onClick={pauseAudio} disabled={audioStatus !== 'playing'}>
              ⏸ {isHindi ? 'रोकें' : 'Pause'}
            </button>

            <button type="button" onClick={resumeAudio} disabled={audioStatus !== 'paused'}>
              ▶ {isHindi ? 'फिर चलाएं' : 'Resume'}
            </button>

            <button type="button" onClick={stopAudio} disabled={audioStatus === 'stopped'}>
              ■ {isHindi ? 'बंद करें' : 'Stop'}
            </button>
          </div>

          <p className="audio-status" aria-live="polite">
            {audioStatus === 'playing' && (isHindi ? '🔊 ऑडियो चल रहा है...' : '🔊 Audio is playing...')}
            {audioStatus === 'paused' && (isHindi ? '⏸ ऑडियो रुका हुआ है।' : '⏸ Audio paused.')}
            {audioStatus === 'stopped' && (isHindi ? 'चलाने के लिए तैयार।' : 'Ready to play.')}
            {audioStatus === 'unsupported' && 'Your browser does not support audio narration.'}
            {audioStatus === 'error' && (isHindi ? 'ऑडियो नहीं चल पाया। दोबारा कोशिश करें।' : 'Audio could not be played. Please try again.')}
          </p>

          <p className="audio-note">
            {isHindi
              ? 'ऑडियो आपके ब्राउज़र की आवाज़ प्रणाली का उपयोग करता है।'
              : "Audio narration uses your browser's built-in speech engine."}
          </p>
        </section>

        {/* HISTORICAL TIMELINE */}
        <section className="historical-timeline">
          <span className="timeline-label">
            {isHindi ? 'समय की यात्रा' : 'JOURNEY THROUGH TIME'}
          </span>

          <h2>{isHindi ? 'ऐतिहासिक समयरेखा' : 'Historical Timeline'}</h2>

          <p>
            {isHindi
              ? `${place.name} के इतिहास की महत्वपूर्ण घटनाएं।`
              : `Explore the important events in the history of ${place.name}.`}
          </p>

          {timeline.length > 0 ? (
            <div className="timeline-list">
              {timeline.map((event, index) => (
                <div className="timeline-item" key={index}>
                  <div className="timeline-marker"></div>

                  <div className="timeline-event">
                    <span className="timeline-year">{event.year}</span>

                    <h3>
                      {isHindi
                        ? event.titleHindi || 'शीर्षक उपलब्ध नहीं है'
                        : event.title}
                    </h3>

                    <p>
                      {isHindi
                        ? event.descriptionHindi || 'विवरण उपलब्ध नहीं है।'
                        : event.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="timeline-empty">
              {isHindi ? 'समयरेखा जल्द उपलब्ध होगी।' : 'Historical timeline events will be added soon.'}
            </p>
          )}
        </section>

        {/* HERITAGE STORY MODE */}
        <section className="story-mode-section">
          <div className="story-mode-heading">
            <span>{isHindi ? 'विरासत का अनुभव' : 'IMMERSIVE HERITAGE EXPERIENCE'}</span>

            <h2>
              {isHindi ? `${place.name} की कहानी` : `Explore the Story of ${place.name}`}
            </h2>

            <p>
              {isHindi
                ? 'इस ऐतिहासिक स्थल का इतिहास, वास्तुकला और सांस्कृतिक महत्व जानें।'
                : 'Discover the history, architecture and cultural importance of this landmark.'}
            </p>
          </div>

          <button
            className="story-mode-btn"
            onClick={() => setShowStory(!showStory)}
          >
            {showStory
              ? (isHindi ? 'स्टोरी मोड बंद करें' : 'Close Story Mode')
              : (isHindi ? 'विरासत की कहानी शुरू करें' : 'Start Heritage Story')}
          </button>

          {showStory && (
            <div className="story-mode-content">
              <div className="story-image">
                {place.image && (
                  <img src={place.image} alt={place.name} />
                )}
              </div>

              <div className="story-text">
                <span>{isHindi ? 'अध्याय 01' : 'CHAPTER 01'}</span>

                <h3>{isHindi ? 'इतिहास' : `The Story Behind ${place.name}`}</h3>
                <p>{displayedHistory || (isHindi ? 'जानकारी उपलब्ध नहीं है।' : 'Historical information coming soon.')}</p>

                <span>{isHindi ? 'अध्याय 02' : 'CHAPTER 02'}</span>

                <h3>{isHindi ? 'वास्तुकला और विरासत' : 'Architecture & Heritage'}</h3>
                <p>{displayedArchitecture || (isHindi ? 'जानकारी उपलब्ध नहीं है।' : 'Architecture details coming soon.')}</p>

                <span>{isHindi ? 'अध्याय 03' : 'CHAPTER 03'}</span>

                <h3>{isHindi ? 'क्या आप जानते हैं?' : 'Did You Know?'}</h3>

                {displayedFacts.length > 0 ? (
                  <ul>
                    {displayedFacts.map((fact, index) => (
                      <li key={index}>{fact}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{isHindi ? 'रोचक तथ्य जल्द उपलब्ध होंगे।' : 'Interesting facts will be added soon.'}</p>
                )}
              </div>
            </div>
          )}
        </section>

      </div>
    </div>
  )
}

export default LandmarkDetails
