import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import haiVideo from '../../HAI.mp4';
import heheVideo from '../../HEHE.mp4';
import seeVideo from '../../SEE.mp4';

const LOCATIONS = [
  { id: 'malang', lat: -7.9666, lng: 112.6326, title: 'Haii', date: '15 Desember 2026', videoSrc: haiVideo },
  { id: 'jakarta', lat: -6.2088, lng: 106.8456, title: 'Manusia', date: '15 Desember 2026', videoSrc: heheVideo },
  { id: 'bengkulu', lat: -3.8004, lng: 102.2655, title: 'Lucuu', date: '15 Desember 2026', videoSrc: seeVideo },
];

function pinIcon() {
  return L.divIcon({ className: 'memory-map-pin-wrap', html: '<span class="memory-map-pin">✿</span>', iconSize: [38, 48], iconAnchor: [19, 42] });
}

export default function MemoryMap({ tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' }) {
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return undefined;
    const map = L.map(mapElementRef.current, { zoomControl: false, scrollWheelZoom: false, attributionControl: true });
    L.tileLayer(tileUrl, { maxZoom: 18, attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
    LOCATIONS.forEach((location) => L.marker([location.lat, location.lng], { icon: pinIcon(), title: location.title }).addTo(map).on('click', () => setSelected(location)));
    map.fitBounds(L.latLngBounds(LOCATIONS.map(({ lat, lng }) => [lat, lng])), { padding: [40, 40], maxZoom: 5 });
    mapRef.current = map;
    const timer = window.setTimeout(() => map.invalidateSize(), 0);
    return () => { window.clearTimeout(timer); map.remove(); mapRef.current = null; };
  }, [tileUrl]);

  return (
    <section className="memory-map-section" data-testid="memory-map" aria-labelledby="memory-map-title">
      <p className="stage3-section-label">05 / MAP</p>
      <h2 id="memory-map-title">Klik tag di petanya</h2>
      <div className="memory-map-frame">
        <div ref={mapElementRef} className="memory-map-canvas" aria-label="Peta dengan pin Malang, Jakarta, dan Bengkulu" />
        <div className="memory-map-compass" aria-hidden="true">N<br /><span>✦</span></div>
        <div className="memory-map-location-list" aria-label="Daftar lokasi kenangan">
          {LOCATIONS.map((location, index) => <button key={location.id} className="memory-map-location" type="button" onClick={() => { setSelected(location); mapRef.current?.setView([location.lat, location.lng], 7); }}><span>{String(index + 1).padStart(2, '0')}</span>{location.title}</button>)}
        </div>
      </div>
      {selected && <div className="memory-modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
        <article className="memory-modal" role="dialog" aria-modal="true" aria-labelledby="memory-modal-title" onClick={(event) => event.stopPropagation()}>
          <button className="memory-modal-close" type="button" aria-label="Tutup memory modal" onClick={() => setSelected(null)}>×</button>
          <p className="stage3-section-label">😊😊</p>
          <div className="memory-modal-media">{selected.videoSrc ? <video key={selected.id} controls autoPlay playsInline src={selected.videoSrc} /> : <span>video ucapan<br /><small>segera hadir 🌸</small></span>}</div>
          <h3 id="memory-modal-title">{selected.title}</h3>
          <p>{selected.date}</p>
        </article>
      </div>}
    </section>
  );
}
