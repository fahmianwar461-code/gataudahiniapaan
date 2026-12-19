import { fireEvent, render, screen } from '@testing-library/react';
import Stage3Scrapbook from './Stage3Scrapbook';

describe('Stage3Scrapbook', () => {
  it('renders the collage, responsive YouTube and Spotify embeds', () => {
    render(<Stage3Scrapbook />);
    expect(screen.getByRole('heading', { name: /selamat menyelesaikan sempronya piii!!!😁/i })).toBeInTheDocument();
    const videoEl = screen.getByTitle(/video digital/i);
    expect(videoEl.tagName).toBe('VIDEO');
    expect(videoEl.getAttribute('src')).toContain('KUNINGVID.mp4');
    expect(screen.getByTitle(/spotify/i)).toHaveAttribute(
      'src',
      'https://open.spotify.com/embed/track/6ne24uxM9G8RtBlPy4fPRd?utm_source=generator&t=56',
    );
    expect(screen.getAllByTestId('scratch-polaroid')).toHaveLength(5);
    const mediaFlowerStickers = screen.getAllByTestId('media-frame-flower');
    expect(mediaFlowerStickers).toHaveLength(5);
    expect(new Set(mediaFlowerStickers.map((sticker) => decodeURIComponent(sticker.getAttribute('src')).split('/').pop())).size).toBe(5);
    mediaFlowerStickers.forEach((sticker) => {
      expect(decodeURIComponent(sticker.getAttribute('src'))).toContain('Stiker Bunga');
    });
    expect(decodeURIComponent(screen.getByTestId('stage3-letter-paper').getAttribute('src'))).toContain('Dear You.png');
    expect(screen.getByTestId('letter-scratch-canvas')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /surat dear you/i })).toBeInTheDocument();
    expect(decodeURIComponent(screen.getByTestId('stage3-footer-flower').getAttribute('src'))).toContain('flow123.png');
    expect(screen.getAllByTestId('stage3-footer-flower-accent')).toHaveLength(2);
    screen.getAllByTestId('stage3-footer-flower-accent').forEach((sticker) => {
      expect(decodeURIComponent(sticker.getAttribute('src'))).toContain('Stiker Bunga');
    });
    const polaroidStickers = screen.getAllByTestId('polaroid-cat-sticker');
    expect(polaroidStickers).toHaveLength(5);
    polaroidStickers.forEach((sticker) => {
      expect(sticker.getAttribute('src')).toContain('kucing3');
      expect(sticker.className).toMatch(/scratch-cat-sticker--(left|right)/);
    });
    const polaroidFlowerStickers = screen.getAllByTestId('polaroid-flower-sticker');
    expect(polaroidFlowerStickers).toHaveLength(5);
    expect(new Set(polaroidFlowerStickers.map((sticker) => decodeURIComponent(sticker.getAttribute('src')))).size).toBe(5);
    polaroidFlowerStickers.forEach((sticker) => {
      expect(decodeURIComponent(sticker.getAttribute('src'))).toContain('Stiker Bunga');
      expect(sticker.className).toMatch(/scratch-flower-sticker--(left|right)/);
    });
    const backgroundCatStickers = screen.getAllByTestId('stage3-background-cat-sticker');
    expect(backgroundCatStickers).toHaveLength(5);
    expect(new Set(backgroundCatStickers.map((sticker) => decodeURIComponent(sticker.getAttribute('src')))).size).toBe(5);
    backgroundCatStickers.forEach((sticker) => {
      expect(decodeURIComponent(sticker.getAttribute('src'))).toContain('Stiker transparan/kucing');
    });
    expect(screen.getByTestId('memory-map')).toBeInTheDocument();
    ['Haii', 'Manusia', 'Lucu'].forEach((city) => {
      expect(screen.getByRole('button', { name: new RegExp(city, 'i') })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /play voice note/i })).not.toBeInTheDocument();
    expect(document.querySelector('.cursor-sticker-trail')).toBeInTheDocument();
  });

  it('renders 5 empty polaroid frames ready for photobooth', () => {
    render(<Stage3Scrapbook />);
    expect(screen.getAllByTestId('scratch-polaroid')).toHaveLength(5);
    expect(screen.getAllByText(/isi lewat photobooth/i)).toHaveLength(5);
    expect(screen.getByText(/sudah waktunya tutup itu laptop/i)).toBeInTheDocument();
  });

  it('opens HAI.mp4 and HEHE.mp4 videos when clicking Haii and Manusia map tags', () => {
    render(<Stage3Scrapbook />);

    fireEvent.click(screen.getByRole('button', { name: /haii/i }));
    let video = document.querySelector('.memory-modal-media video');
    expect(video).toBeInTheDocument();
    expect(video).toHaveAttribute('autoplay');
    expect(video.getAttribute('src')).toContain('HAI.mp4');
    fireEvent.click(screen.getByRole('button', { name: /tutup memory modal/i }));

    fireEvent.click(screen.getByRole('button', { name: /manusia/i }));
    video = document.querySelector('.memory-modal-media video');
    expect(video).toBeInTheDocument();
    expect(video).toHaveAttribute('autoplay');
    expect(video.getAttribute('src')).toContain('HEHE.mp4');
    fireEvent.click(screen.getByRole('button', { name: /tutup memory modal/i }));

    fireEvent.click(screen.getByRole('button', { name: /lucuu/i }));
    video = document.querySelector('.memory-modal-media video');
    expect(video).toBeInTheDocument();
    expect(video).toHaveAttribute('autoplay');
    expect(video.getAttribute('src')).toContain('SEE.mp4');
  });

  it('allows filling a polaroid slot via the photobooth file upload', async () => {
    const OriginalFileReader = window.FileReader;
    class MockFileReader {
      readAsDataURL() {
        this.result = 'data:image/png;base64,photobooth-test';
        this.onload?.();
      }
    }
    window.FileReader = MockFileReader;

    try {
      render(<Stage3Scrapbook />);
      expect(screen.getByRole('region', { name: /photobooth polaroid/i })).toBeInTheDocument();

      fireEvent.click(screen.getByRole('tab', { name: /#2/i }));
      fireEvent.change(screen.getByPlaceholderText(/contoh: selamat sempro/i), {
        target: { value: 'Foto sempro bareng!' },
      });

      const fileInput = screen.getByLabelText(/unggah foto untuk polaroid/i);
      const file = new File(['dummy'], 'selfie.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [file] } });

      expect(screen.getByAltText('Kenangan kedua')).toHaveAttribute(
        'src',
        'data:image/png;base64,photobooth-test',
      );
      expect(screen.getByText('Foto sempro bareng!')).toBeInTheDocument();

      // Photostrip templates & save button become active
      expect(screen.getByRole('region', { name: /hasil photobooth dan template strip/i })).toBeInTheDocument();
      const templates = screen.getAllByRole('radio');
      expect(templates).toHaveLength(4);
      fireEvent.click(screen.getByRole('radio', { name: /favorite person/i }));
      expect(screen.getByRole('radio', { name: /favorite person/i })).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('button', { name: /simpan hasil foto strip/i })).toBeEnabled();
    } finally {
      window.FileReader = OriginalFileReader;
    }
  });
});
