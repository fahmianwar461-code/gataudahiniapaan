import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

function dragStampToSlot(stamp, slot) {
  const data = {};
  const dataTransfer = {
    effectAllowed: 'none',
    setData: (type, value) => { data[type] = value; },
    getData: (type) => data[type] || '',
  };
  fireEvent.dragStart(stamp, { dataTransfer });
  fireEvent.dragOver(slot, { dataTransfer });
  fireEvent.drop(slot, { dataTransfer });
  fireEvent.dragEnd(stamp, { dataTransfer });
}

async function placeThreeStamps() {
  const stamps = screen.getAllByRole('button', { name: /^Perangko/i });
  const slots = screen.getAllByRole('listitem', { name: /kotak perangko/i });
  stamps.slice(0, 3).forEach((stamp, index) => dragStampToSlot(stamp, slots[index]));
}

describe('Digital Love Scrapbook story flow', () => {
  it('starts at the mailbox scene', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /persembahan kecil untukmu/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Perangko/i })).toHaveLength(6);
  });

  it('moves from mailbox to the pixel gift dialog after opening', async () => {
    const user = userEvent.setup();
    render(<App transitionDuration={0} />);
    await placeThreeStamps();
    expect(await screen.findByRole('heading', { name: /open this gift/i })).toBeInTheDocument();
  });

  it('opens the RPG game after clicking START on the mini digital world screen', async () => {
    const user = userEvent.setup();
    render(<App transitionDuration={0} />);
    const introAudio = screen.getByTestId('intro-bgm-audio');
    expect(introAudio).toHaveAttribute('src', '/assets/SOUNDPAGE.mpeg');
    expect(screen.getByRole('button', { name: /matikan musik latar/i })).toBeInTheDocument();
    await placeThreeStamps();
    await screen.findByRole('heading', { name: /open this gift/i }, { timeout: 2000 });
    expect(screen.getByTestId('intro-bgm-audio')).toBe(introAudio);
    await user.click(screen.getByRole('button', { name: 'YES' }));
    await screen.findByRole('heading', { name: /i made you a pixel site/i });
    expect(screen.getByTestId('intro-bgm-audio')).toBe(introAudio);
    await user.click(screen.getByRole('button', { name: /next/i }));
    await screen.findByRole('heading', { name: /mini digital world/i });
    expect(screen.getByTestId('intro-bgm-audio')).toBe(introAudio);
    await user.click(screen.getByRole('button', { name: 'START' }));
    expect(await screen.findByText(/misi 1: ambil bunga dari taman/i)).toBeInTheDocument();
  });
});
