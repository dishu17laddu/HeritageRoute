
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

function HeritageMap({ places = [], onSelectPlace }) {
  return (
    <div className="map-container">
      <MapContainer
        center={[27.5, 78.5]}
        zoom={6}
        scrollWheelZoom={true}
        style={{ height: '450px', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {places.map((place) => (
          <Marker position={place.position} key={place.name}>
            <Popup>
              <div>
                <h3>{place.name}</h3>
                <p><strong>Location:</strong> {place.location}</p>
                <p>{place.description}</p>

                <button
                  type="button"
                  onClick={() => onSelectPlace?.(place)}
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

export default HeritageMap
