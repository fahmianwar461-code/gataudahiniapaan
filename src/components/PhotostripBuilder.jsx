import { useCallback, useEffect, useMemo, useState } from 'react';

export const STRIP_WIDTH = 600;
export const STRIP_HEIGHT = 1800;

export const FOTOSTRIP_TEMPLATES = [
  {
    id: '1',
    name: 'Archive Memory',
    src: '/assets/fotostrip/1.png',
    slots: [
      { x: 60, y: 192, w: 480, h: 420 },
      { x: 60, y: 636, w: 480, h: 420 },
      { x: 60, y: 1079, w: 480, h: 420 },
    ],
  },
  {
    id: '2',
    name: 'Snap News',
    src: '/assets/fotostrip/2.png',
    slots: [
      { x: 42, y: 496, w: 516, h: 369 },
      { x: 42, y: 885, w: 516, h: 370 },
      { x: 42, y: 1275, w: 516, h: 370 },
    ],
  },
  {
    id: '3',
    name: 'Memories',
    src: '/assets/fotostrip/3.png',
    slots: [
      { x: 117, y: 276, w: 382, h: 239 },
      { x: 117, y: 697, w: 382, h: 240 },
      { x: 117, y: 1120, w: 382, h: 239 },
    ],
  },
  {
    id: '4',
    name: 'Favorite Person',
    src: '/assets/fotostrip/4.png',
    slots: [
      { x: 112, y: 148, w: 376, h: 254 },
      { x: 112, y: 588, w: 376, h: 253 },
      { x: 114, y: 1028, w: 376, h: 254 },
    ],
  },
];

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawCoverImage(ctx, img, { x, y, w, h }) {
  const imgRatio = (img.naturalWidth || img.width || 1) / (img.naturalHeight || img.height || 1);
  const slotRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth || img.width || 1;
  let sh = img.naturalHeight || img.height || 1;

  if (imgRatio > slotRatio) {
    sw = sh * slotRatio;
    sx = ((img.naturalWidth || img.width || 1) - sw) / 2;
  } else {
    sh = sw / slotRatio;
    sy = ((img.naturalHeight || img.height || 1) - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export default function PhotostripBuilder({ photos }) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(FOTOSTRIP_TEMPLATES[0].id);
  const [slotMap, setSlotMap] = useState([0, 1, 2]);
  const [saveStatus, setSaveStatus] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const template = useMemo(
    () => FOTOSTRIP_TEMPLATES.find((t) => t.id === selectedTemplateId) || FOTOSTRIP_TEMPLATES[0],
    [selectedTemplateId],
  );

  // Auto-populate strip slots with newly filled photos if current slot is still empty
  useEffect(() => {
    const filledIndices = photos
      .map((photo, idx) => (photo.src ? idx : -1))
      .filter((idx) => idx !== -1);
    if (filledIndices.length === 0) return;

    setSlotMap((prev) => {
      let changed = false;
      const next = prev.map((photoIdx, stripIdx) => {
        if (photos[photoIdx]?.src) return photoIdx;
        const candidate = filledIndices[stripIdx] ?? filledIndices[0];
        if (candidate !== photoIdx) {
          changed = true;
          return candidate;
        }
        return photoIdx;
      });
      return changed ? next : prev;
    });
  }, [photos]);

  const hasAnyPhoto = photos.some((photo) => Boolean(photo.src));

  const handleSaveStrip = useCallback(async () => {
    setSaveStatus('');
    setIsSaving(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = STRIP_WIDTH;
      canvas.height = STRIP_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setSaveStatus('Browser tidak mendukung pembuatan gambar.');
        return;
      }

      // Base warm background behind slots
      ctx.fillStyle = '#1b0f18';
      ctx.fillRect(0, 0, STRIP_WIDTH, STRIP_HEIGHT);

      // Draw the 3 selected photos inside their slots
      for (let i = 0; i < template.slots.length; i += 1) {
        const slot = template.slots[i];
        const photo = photos[slotMap[i]];
        if (photo?.src) {
          try {
            const photoImg = await loadImage(photo.src);
            drawCoverImage(ctx, photoImg, slot);
          } catch {
            ctx.fillStyle = '#3b2434';
            ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
          }
        } else {
          ctx.fillStyle = '#3b2434';
          ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
        }
      }

      // Draw transparent-window template overlay on top so bows/flowers overlap cleanly
      const templateImg = await loadImage(template.src);
      ctx.drawImage(templateImg, 0, 0, STRIP_WIDTH, STRIP_HEIGHT);

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `photostrip-${template.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setSaveStatus('Hasil foto strip berhasil disimpan! 🌸');
    } catch {
      setSaveStatus('Gagal menyimpan foto strip. Coba lagi ya.');
    } finally {
      setIsSaving(false);
    }
  }, [photos, slotMap, template]);

  return (
    <section className="photostrip-card" aria-label="Hasil Photobooth dan Template Strip">
      <div className="photostrip-header">
        <div>
          <p className="stage3-section-label">✦ hasil photobooth</p>
          <h3>Pilih Template &amp; Simpan Strip Foto</h3>
        </div>
      </div>

      <div className="photostrip-layout">
        <div className="photostrip-preview-wrap">
          <div
            className="photostrip-preview"
            data-testid="photostrip-preview"
            aria-label={`Pratinjau strip foto template ${template.name}`}
          >
            {template.slots.map((slot, stripIdx) => {
              const photo = photos[slotMap[stripIdx]];
              return (
                <div
                  key={`${template.id}-${stripIdx}`}
                  className="photostrip-slot"
                  style={{
                    left: `${(slot.x / STRIP_WIDTH) * 100}%`,
                    top: `${(slot.y / STRIP_HEIGHT) * 100}%`,
                    width: `${(slot.w / STRIP_WIDTH) * 100}%`,
                    height: `${(slot.h / STRIP_HEIGHT) * 100}%`,
                  }}
                >
                  {photo?.src ? (
                    <img src={photo.src} alt={`Strip foto ${stripIdx + 1}`} />
                  ) : (
                    <span>#{slotMap[stripIdx] + 1}</span>
                  )}
                </div>
              );
            })}
            <img
              className="photostrip-overlay"
              src={template.src}
              alt={`Template strip ${template.name}`}
              draggable={false}
            />
          </div>
        </div>

        <div className="photostrip-controls">
          <div>
            <p className="photostrip-label">1. Pilih template strip foto:</p>
            <div className="photostrip-templates" role="radiogroup" aria-label="Pilihan template strip foto">
              {FOTOSTRIP_TEMPLATES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selectedTemplateId === item.id}
                  className={`photostrip-template-btn ${selectedTemplateId === item.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setSelectedTemplateId(item.id);
                    setSaveStatus('');
                  }}
                >
                  <img src={item.src} alt={`Template ${item.name}`} />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="photostrip-label">2. Pilih foto polaroid untuk 3 kotak strip:</p>
            <div className="photostrip-slot-selectors">
              {slotMap.map((selectedPhotoIdx, stripIdx) => (
                <label key={stripIdx} className="photostrip-select-field">
                  <span>Foto {stripIdx + 1}</span>
                  <select
                    aria-label={`Pilih polaroid untuk foto ${stripIdx + 1}`}
                    value={selectedPhotoIdx}
                    onChange={(e) => {
                      const nextIdx = Number(e.target.value);
                      setSlotMap((prev) => prev.map((v, i) => (i === stripIdx ? nextIdx : v)));
                      setSaveStatus('');
                    }}
                  >
                    {photos.map((p, pIdx) => (
                      <option key={p.alt} value={pIdx}>
                        Polaroid #{pIdx + 1}{p.src ? ' ✓' : ' (kosong)'}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="photobooth-btn is-primary photostrip-save-btn"
            onClick={handleSaveStrip}
            disabled={isSaving || !hasAnyPhoto}
          >
            {isSaving ? 'Menyimpan...' : '💾 Simpan Hasil Foto Strip'}
          </button>

          {!hasAnyPhoto && (
            <p className="photostrip-hint">Isi minimal 1 foto di Photobooth dulu supaya tombol simpan aktif 🌸</p>
          )}
          {saveStatus && (
            <p className="photostrip-status" role="status">{saveStatus}</p>
          )}
        </div>
      </div>
    </section>
  );
}
