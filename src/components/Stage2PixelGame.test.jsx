import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Stage2PixelGame from './Stage2PixelGame';

describe('Stage2PixelGame', () => {
  it('starts with the evasive OPEN THIS GIFT dialog', () => {
    render(<Stage2PixelGame />);
    expect(screen.getByRole('heading', { name: /open this gift/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'YES' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'NO' })).toBeInTheDocument();
    expect(screen.getByText('STAGE 02 / PIXEL QUEST')).toBeInTheDocument();
    expect(screen.getAllByTestId('pixel-flower-logo')).toHaveLength(2);
  });

  it('moves from dialog to intro and then title screen', async () => {
    const user = userEvent.setup();
    render(<Stage2PixelGame onStart={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'YES' }));
    expect(screen.getByRole('heading', { name: /i made you a pixel site/i })).toBeInTheDocument();
    expect(screen.getByText('STAGE 02 / PIXEL QUEST')).toBeInTheDocument();
    expect(screen.getAllByTestId('pixel-flower-logo')).toHaveLength(2);
    expect(screen.getByText(/a little magic today/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByText('STAGE 02 / PIXEL QUEST')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /mini digital world/i })).toBeInTheDocument();
  });

  it('calls onStart when START is clicked', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    render(<Stage2PixelGame onStart={onStart} />);
    await user.click(screen.getByRole('button', { name: 'YES' }));
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByRole('heading', { name: /mini digital world/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'START' }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
