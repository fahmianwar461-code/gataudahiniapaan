import { useCallback, useEffect, useRef, useState } from 'react';

const FILTERS = [
  { id: 'none', label: 'Normal', css: 'none' },
  { id: 'warm', label: 'Warm Retro', css: 'sepia(0.32) saturate(1.25) contrast(1.04)' },
  { id: 'bw', label: 'B&W Klasik', css: 'grayscale(1) contrast(1.12)' },
  { id: 'pastel', label: 'Soft Pastel', css: 'brightness(1.08) saturate(0.88) hue-rotate(-8deg)' },
];

export default function PolaroidPhotobooth({ photos, onCapture, onResetSlot }) {
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [activeFilter, setActiveFilter] = useState(FILTERS[0]);
  const [captionInput, setCaptionInput] = useState('');
  const [flash, setFlash] = useState(false);
  const [countdown, setCountdown] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const countdownTimerRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdown(null);
    streamRef.current?.getTracks?.().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  async function startCamera() {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Kamera tidak tersedia di browser ini. Kamu tetap bisa unggah foto dari galeri.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play?.().catch?.(() => {});
        }
      }, 0);
    } catch {
      setCameraError('Izin kamera ditolak atau tidak ditemukan. Gunakan tombol Unggah Foto sebagai alternatif.');
    }
  }

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 640;
    const size = Math.min(width, height);
    const sx = (width - size) / 2;
    const sy = (height - size) / 2;

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.filter = activeFilter.css;
    // Mirror horizontally so selfie matches preview
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, size, size, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 260);

    onCapture(selectedSlot, {
      src: dataUrl,
      caption: captionInput.trim() || `Photobooth #${selectedSlot + 1} 🌸`,
    });
  }, [activeFilter.css, captionInput, onCapture, selectedSlot]);

  function startCountdownCapture() {
    if (!cameraActive || countdown !== null) return;
    let remaining = 3;
    setCountdown(remaining);
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        setCountdown(null);
        captureFrame();
      } else {
        setCountdown(remaining);
      }
    }, 800);
  }

  function handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCapture(selectedSlot, {
          src: reader.result,
          caption: captionInput.trim() || `Kenangan #${selectedSlot + 1} 🌸`,
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  const currentPhoto = photos[selectedSlot];

  return (
    <section className="photobooth-card" aria-label="Photobooth Polaroid">
      <div className="photobooth-header">
        <div>
          <p className="stage3-section-label">✦ mini photobooth</p>
          <h3>Isi Polaroid dengan Fotomu</h3>
        </div>
        <div className="photobooth-slots" role="tablist" aria-label="Pilih slot polaroid">
          {photos.map((photo, index) => (
            <button
              key={photo.alt}
              type="button"
              role="tab"
              aria-selected={selectedSlot === index}
              className={`photobooth-slot-btn ${selectedSlot === index ? 'is-active' : ''} ${photo.isCustom ? 'is-filled' : ''}`}
              onClick={() => setSelectedSlot(index)}
            >
              #{index + 1} {photo.isCustom ? '✓' : ''}
            </button>
          ))}
        </div>
      </div>

      <div className="photobooth-body">
        <div className="photobooth-viewfinder">
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="photobooth-video"
              style={{ filter: activeFilter.css }}
            />
          ) : (
            <div className="photobooth-placeholder">
              {currentPhoto.src ? (
                <>
                  <img src={currentPhoto.src} alt={`Pratinjau Polaroid ${selectedSlot + 1}`} />
                  <span>Slot #{selectedSlot + 1} siap diisi</span>
                </>
              ) : (
                <div className="photobooth-empty-box">
                  <span className="photobooth-empty-icon" aria-hidden="true">📷</span>
                  <span>Slot #{selectedSlot + 1} siap diisi</span>
                </div>
              )}
            </div>
          )}
          {countdown !== null && <div className="photobooth-countdown" aria-live="assertive">{countdown}</div>}
          {flash && <div className="photobooth-flash" aria-hidden="true" />}
        </div>

        <div className="photobooth-controls">
          <div className="photobooth-filters" role="group" aria-label="Filter foto">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className={`photobooth-filter-btn ${activeFilter.id === filter.id ? 'is-active' : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <label className="photobooth-caption-field">
            <span>Teks di bawah polaroid #{selectedSlot + 1}</span>
            <input
              type="text"
              maxLength={40}
              placeholder="Contoh: Selamat sempro! 🌸"
              value={captionInput}
              onChange={(e) => setCaptionInput(e.target.value)}
            />
          </label>

          <div className="photobooth-actions">
            {!cameraActive ? (
              <button type="button" className="photobooth-btn is-primary" onClick={startCamera}>
                📷 Buka Kamera
              </button>
            ) : (
              <>
                <button type="button" className="photobooth-btn is-primary" onClick={captureFrame}>
                  📸 Jepret Sekarang
                </button>
                <button type="button" className="photobooth-btn" onClick={startCountdownCapture} disabled={countdown !== null}>
                  ⏱ Timer 3s
                </button>
                <button type="button" className="photobooth-btn is-ghost" onClick={stopCamera}>
                  Tutup Kamera
                </button>
              </>
            )}

            <button
              type="button"
              className="photobooth-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              📁 Unggah Foto
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="photobooth-file-input"
              aria-label="Unggah foto untuk polaroid"
              onChange={handleFileUpload}
            />

            {currentPhoto.isCustom && (
              <button
                type="button"
                className="photobooth-btn is-ghost"
                onClick={() => onResetSlot(selectedSlot)}
              >
                ↺ Reset #{selectedSlot + 1}
              </button>
            )}
          </div>

          {cameraError && <p className="photobooth-error" role="status">{cameraError}</p>}
        </div>
      </div>
    </section>
  );
}
