import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import VoiceNotePlayer from './VoiceNotePlayer';

describe('VoiceNotePlayer', () => {
  it('renders an accessible capsule player with animated waveform bars', async () => {
    const user = userEvent.setup();
    render(<VoiceNotePlayer />);
    expect(screen.getByRole('button', { name: /play voice note/i })).toBeInTheDocument();
    expect(screen.getAllByTestId('waveform-bar')).toHaveLength(18);
    await user.click(screen.getByRole('button', { name: /play voice note/i }));
    expect(screen.getByRole('button', { name: /pause voice note/i })).toBeInTheDocument();
  });
});
