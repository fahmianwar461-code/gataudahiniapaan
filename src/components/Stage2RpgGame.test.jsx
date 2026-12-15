import { act, fireEvent, render, screen } from '@testing-library/react';
import Stage2RpgGame, { isWalkable } from './Stage2RpgGame';

describe('Stage2RpgGame', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders latar-rpg background, rpg karakter sprites, PC control guide, and mobile D-pad', () => {
    render(<Stage2RpgGame onComplete={vi.fn()} />);

    expect(screen.getByAltText(/latar taman bunga rpg/i)).toHaveAttribute('src', '/assets/latar-rpg.jpeg');
    expect(screen.getByAltText(/karakter pria/i)).toHaveAttribute('src', '/assets/rpg/male-idle.png');
    expect(screen.getByAltText(/karakter wanita kakak skripsi/i)).toHaveAttribute('src', '/assets/rpg/female-walk-down.png');

    // PC/Laptop control guide & BGM toggle
    expect(screen.getByText(/pc \/ laptop:/i)).toBeInTheDocument();
    const audioEl = document.querySelector('audio');
    expect(audioEl).toHaveAttribute('src', '/assets/SOUND.mp3');
    expect(audioEl).toHaveAttribute('loop');
    const bgmBtn = screen.getByRole('button', { name: /matikan musik latar/i });
    expect(bgmBtn).toBeInTheDocument();
    fireEvent.click(bgmBtn);
    expect(screen.getByRole('button', { name: /nyalakan musik latar/i })).toBeInTheDocument();

    // Mobile D-pad controls
    expect(screen.getByRole('button', { name: /gerak ke atas/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /gerak ke kiri/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /gerak ke kanan/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /gerak ke bawah/i })).toBeInTheDocument();
  });

  it('completes all 3 RPG quests from picking flowers to giving them to Kakak Skripsi', () => {
    const onComplete = vi.fn();
    render(<Stage2RpgGame onComplete={onComplete} />);

    // Misi 1: Ambil Bunga dari Taman (PLAYER_START 44,148 -> FLOWER_SPOT 105,150)
    expect(screen.getByText(/misi 1: ambil bunga dari taman/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    fireEvent.keyUp(window, { key: 'ArrowRight' });

    fireEvent.click(screen.getByRole('button', { name: /petik bunga/i }));

    // Misi 2: Temui Karakter Wanita via jalur batu pijakan -> jembatan tengah -> bangunan kayu
    expect(screen.getByText(/misi 2: antarkan bunga ke tuan putri/i)).toBeInTheDocument();
    expect(screen.getByText(/kamu memetik seikat bunga segar/i)).toBeInTheDocument();

    // Jalan ke kanan menuju batu pijakan (x: ~105 -> ~218)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    act(() => {
      vi.advanceTimersByTime(2550);
    });
    fireEvent.keyUp(window, { key: 'ArrowRight' });

    // Naik melewati batu pijakan (y: ~148 -> ~105)
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    act(() => {
      vi.advanceTimersByTime(950);
    });
    fireEvent.keyUp(window, { key: 'ArrowUp' });

    // Jalan ke kanan melewati jembatan tengah menuju bangunan kayu (x: ~218 -> ~380)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    act(() => {
      vi.advanceTimersByTime(3800);
    });
    fireEvent.keyUp(window, { key: 'ArrowRight' });

    // Naik sedikit ke depan tangga bangunan kayu (y: ~105 -> ~94)
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    act(() => {
      vi.advanceTimersByTime(250);
    });
    fireEvent.keyUp(window, { key: 'ArrowUp' });

    fireEvent.click(screen.getByRole('button', { name: /berikan bunga/i }));

    // Misi 3: Berikan Bunga! + Female holds bouquet + Portraits + Sequential Dialogue
    expect(screen.getByText(/misi 3: berikan bunga/i)).toBeInTheDocument();
    expect(screen.getByAltText(/karakter wanita kakak skripsi/i)).toHaveAttribute('src', '/assets/rpg/female-bouquet.png');
    expect(screen.getByAltText(/potret karakter pria/i)).toHaveAttribute('src', '/assets/rpg/male-portrait.png');
    expect(screen.getByText(/\+100 affection \/ quest completed/i)).toBeInTheDocument();

    // Dialog muncul bergantian: "Aku" dulu dari kiri + tombol LANJUTKAN untuk memunculkan "Tuan putri"
    expect(screen.getByText(/aku:/i)).toBeInTheDocument();
    expect(screen.getByText(/ini untukmu\.\.\.selamat ya atas seminarnya!!😁/i)).toBeInTheDocument();
    expect(screen.queryByText(/tuan putri:/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /lanjutkan cerita/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^lanjutkan →$/i }));

    expect(screen.getByAltText(/potret karakter wanita/i)).toHaveAttribute('src', '/assets/rpg/female-portrait.png');
    expect(screen.getByText(/tuan putri:/i)).toBeInTheDocument();
    expect(screen.getByText(/bunganya cantik sekali/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /lanjutkan cerita/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('allows walking on red-line paths and bridges but blocks grass, water, and flowerbeds', () => {
    // Red-line paths & bridges are walkable
    expect(isWalkable(44, 148)).toBe(true); // Front of left iron gate
    expect(isWalkable(105, 150)).toBe(true); // Bottom road flower spot
    expect(isWalkable(199, 60)).toBe(true); // Vertical path behind fountain
    expect(isWalkable(285, 102)).toBe(true); // Middle wooden bridge
    expect(isWalkable(380, 94)).toBe(true); // Front of right wooden gazebo

    // Flowerbeds, pond water, and right-edge grass are blocked
    expect(isWalkable(105, 168)).toBe(false); // Bottom flowerbeds
    expect(isWalkable(260, 114)).toBe(false); // Pond water
    expect(isWalkable(390, 126)).toBe(false); // Grass between gazebo and lower bridge
    expect(isWalkable(180, 40)).toBe(false); // Sky / distant hills
  });
});
