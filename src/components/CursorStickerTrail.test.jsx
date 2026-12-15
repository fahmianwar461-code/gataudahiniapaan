import { fireEvent, render } from '@testing-library/react';
import CursorStickerTrail from './CursorStickerTrail';

describe('CursorStickerTrail', () => {
  it('leaves a small flower or cat sticker at the moving cursor', () => {
    const { container } = render(<CursorStickerTrail />);
    const pointerMove = new MouseEvent('pointermove', { bubbles: true, clientX: 120, clientY: 240 });
    Object.defineProperty(pointerMove, 'pointerType', { value: 'mouse' });
    fireEvent(window, pointerMove);

    const particle = container.querySelector('.cursor-sticker-particle');
    expect(particle).toBeInTheDocument();
    expect(decodeURIComponent(particle.getAttribute('src'))).toMatch(/Stiker transparan\/(Bunga|kucing)\//);
    expect(parseFloat(particle.style.width)).toBeGreaterThanOrEqual(30);
    expect(parseFloat(particle.style.width)).toBeLessThanOrEqual(40);
  });
});
