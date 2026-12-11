import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusTrail } from './StatusTrail.jsx';

describe('StatusTrail', () => {
  it('only offers valid transitions in interactive mode', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<StatusTrail status="applied" mode="interactive" onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Set status to Interview' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Set status to Wishlist' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Set status to Applied' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Set status to Interview' }));
    await user.click(screen.getByRole('button', { name: 'Set status to Rejected' }));

    expect(onChange).toHaveBeenNthCalledWith(1, 'interview');
    expect(onChange).toHaveBeenNthCalledWith(2, 'rejected');
  });

  it('does not allow transitions while busy', () => {
    render(<StatusTrail status="applied" mode="interactive" disabled onChange={vi.fn()} />);

    expect(
      screen.queryByRole('button', { name: 'Set status to Interview' }),
    ).not.toBeInTheDocument();
  });

  it('shows the current status and a rejected marker', () => {
    render(
      <StatusTrail
        status="rejected"
        history={[
          { status: 'wishlist' },
          { status: 'applied' },
          { status: 'interview' },
          { status: 'rejected' },
        ]}
      />,
    );

    expect(screen.getByText('Rejected')).toBeInTheDocument();
    expect(screen.getByTitle('Interview')).toBeInTheDocument();
  });

  it('renders counts and handles selection in summary mode', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <StatusTrail
        mode="summary"
        counts={{ wishlist: 4, applied: 12, interview: 3, offer: 1, rejected: 5 }}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByRole('button', { name: 'Show Wishlist applications' })).toHaveTextContent(
      '4',
    );
    expect(screen.getByRole('button', { name: 'Show Interview applications' })).toHaveTextContent(
      '3',
    );

    await user.click(screen.getByRole('button', { name: 'Show Rejected applications' }));
    expect(onSelect).toHaveBeenCalledWith('rejected');
  });
});
