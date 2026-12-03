import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const JAFFNA = [9.6615, 80.0255];
const colors = { critical: '#dc2626', high: '#ea580c', medium: '#ca8a04', low: '#64748b', hospital: '#16a34a', shelter: '#2563eb', fire_station: '#b91c1c', police: '#1e3a8a', first_aid: '#0d9488', pick: '#7c3aed' };

const dot = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="background:${color};width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 4px rgba(0,0,0,.5)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

function ClickPicker({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

/**
 * markers: [{ id, lat, lng, color, title, body }]
 * onPick(lat, lng): turns the map into a location picker
 * picked: { lat, lng }
 */
export default function MapView({ markers = [], onPick, picked, accuracy, center, zoom = 13, height = 'min(60vh, 420px)' }) {
  const mid = picked ? [picked.lat, picked.lng] : center || JAFFNA;
  return (
    <div style={{ height }} className="overflow-hidden rounded-xl border border-slate-200">
      <MapContainer key={mid.join(',') + (picked ? 'p' : '')} center={mid} zoom={zoom} scrollWheelZoom>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {onPick && <ClickPicker onPick={onPick} />}
        {picked && <Marker position={[picked.lat, picked.lng]} icon={dot(colors.pick)} />}
        {picked && accuracy > 0 && <Circle center={[picked.lat, picked.lng]} radius={accuracy} pathOptions={{ color: colors.pick, weight: 1, fillOpacity: 0.1 }} />}
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]} icon={dot(colors[m.color] || colors.low)}>
            <Popup><strong>{m.title}</strong><br />{m.body}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}