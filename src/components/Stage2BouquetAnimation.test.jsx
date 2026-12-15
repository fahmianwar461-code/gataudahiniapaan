import { act, fireEvent, render, screen } from '@testing-library/react';
import Stage2BouquetAnimation from './Stage2BouquetAnimation';

describe('Stage2BouquetAnimation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the procedural ASCII bouquet canvas and shows FOR YOU + continue button after blooming', () => {
    const onContinue = vi.fn();
    render(<Stage2BouquetAnimation onContinue={onContinue} />);

    expect(screen.getByLabelText(/animasi buket bunga kode ascii/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /lanjutkan/i })).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5200);
    });

    expect(screen.getByText(/F O R\s+Y O U\s+✿/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /lanjutkan/i }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });
});
