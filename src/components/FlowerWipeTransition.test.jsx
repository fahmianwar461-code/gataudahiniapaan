import { fireEvent, render, screen } from '@testing-library/react';
import FlowerWipeTransition from './FlowerWipeTransition';

describe('FlowerWipeTransition', () => {
  it('plays the flower video and completes when it ends', () => {
    const onComplete = vi.fn();
    const { container } = render(
      <FlowerWipeTransition isActive onComplete={onComplete} />,
    );
    const video = container.querySelector('video');
    const seekTo = vi.fn();

    Object.defineProperty(video, 'duration', { configurable: true, value: 5 });
    Object.defineProperty(video, 'currentTime', { configurable: true, set: seekTo });

    expect(video).toHaveAttribute('src', expect.stringContaining('DY.mp4'));
    expect(video).toHaveAttribute('autoplay');
    expect(screen.getByRole('status', { name: 'Membuka halaman berikutnya' })).toBeInTheDocument();

    fireEvent.loadedMetadata(video);
    expect(seekTo).toHaveBeenCalledWith(3);

    fireEvent.ended(video);

    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
