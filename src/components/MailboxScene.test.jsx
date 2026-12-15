import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MailboxScene from './MailboxScene';

function dragStampToTarget(stamp, target, position = {}) {
  const data = {};
  const dataTransfer = {
    effectAllowed: 'none',
    setData: (type, value) => { data[type] = value; },
    getData: (type) => data[type] || '',
  };
  fireEvent.dragStart(stamp, { dataTransfer });
  fireEvent.dragOver(target, { ...position, dataTransfer });
  fireEvent.drop(target, { ...position, dataTransfer });
  fireEvent.dragEnd(stamp, { dataTransfer });
}

describe('MailboxScene stamp puzzle', () => {
  it('shows six cat stamp choices and three empty envelope slots', () => {
    const { container } = render(<MailboxScene onOpen={() => {}} />);

    expect(screen.getAllByRole('button', { name: /^Perangko/i })).toHaveLength(6);
    expect(screen.getAllByRole('listitem', { name: /kotak perangko/i })).toHaveLength(3);
    expect(screen.getByText('Setiap perangko memperlihatkan dirimu yang lucu')).toBeInTheDocument();
    expect(container.querySelector('.mailbox-envelope-slots')).toBeInTheDocument();
  });

  it('only attaches stamps by dragging them onto the envelope and delivers once', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const { container } = render(<MailboxScene onOpen={onOpen} deliveryDuration={0} />);

    const stamps = screen.getAllByRole('button', { name: /^Perangko/i });
    const slots = screen.getAllByRole('listitem', { name: /kotak perangko/i });
    const envelope = container.querySelector('.mailbox-envelope');
    await user.click(stamps[0]);
    expect(slots[0]).toHaveAccessibleName('Kotak perangko 1 kosong');
    dragStampToTarget(stamps[0], envelope);
    dragStampToTarget(stamps[1], slots[1]);
    dragStampToTarget(stamps[2], slots[2]);

    expect(slots[0]).toHaveAccessibleName('Kotak perangko 1 berisi kucing selimut');
    expect(container.querySelectorAll('.mailbox-stamp-slot.has-stamp')).toHaveLength(3);
    expect(screen.getByText(/surat masuk ke lubang kotak pos/i)).toBeInTheDocument();
    await waitFor(() => expect(onOpen).toHaveBeenCalledTimes(1), { timeout: 1500 });
  });
});
