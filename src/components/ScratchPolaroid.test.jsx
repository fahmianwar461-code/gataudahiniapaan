import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ScratchPolaroid from './ScratchPolaroid';

describe('ScratchPolaroid', () => {
  it('exposes a touch and pointer scratch surface over the photo', async () => {
    const user = userEvent.setup();
    render(<ScratchPolaroid src="/assets/foto/11.jpg" alt="Kenangan" />);
    const canvas = screen.getByTestId('scratch-canvas');
    expect(canvas).toBeInTheDocument();
    await user.pointer([{ target: canvas, keys: '[MouseLeft>]' }, { target: canvas, coords: { x: 30, y: 30 } }, { keys: '[/MouseLeft]' }]);
    expect(canvas).toHaveAttribute('aria-label', expect.stringMatching(/scratch/i));
  });
});
