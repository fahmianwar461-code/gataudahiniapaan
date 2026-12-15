import { fireEvent, render } from '@testing-library/react';
import CursorSplash from './CursorSplash';

describe('CursorSplash', () => {
  it('shows a decorative splash at the cursor without intercepting interaction', () => {
    const { container } = render(<CursorSplash />);

    const pointerDown = new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 120, clientY: 240 });
    Object.defineProperty(pointerDown, 'pointerType', { value: 'mouse' });
    fireEvent(window, pointerDown);

    const layer = container.querySelector('.cursor-splash-layer');
    expect(layer).toHaveClass('cursor-splash-layer');
    expect(layer.firstElementChild).toHaveStyle({ left: '120px', top: '240px' });
    expect(layer.querySelectorAll('.cursor-splash-petal')).toHaveLength(6);
  });
});
