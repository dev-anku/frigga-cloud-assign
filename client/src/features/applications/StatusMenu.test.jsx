import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusMenu } from './StatusMenu.jsx';

describe('StatusMenu', () => {
  it('labels the current status and only offers valid next stages', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<StatusMenu status="applied" onChange={onChange} />);

    const trigger = screen.getByRole('button', {
      name: 'Change status. Current status: Applied',
    });
    expect(trigger).toHaveTextContent('Applied');

    await user.click(trigger);

    const menu = screen.getByRole('menu', { name: 'Change application status' });
    expect(within(menu).getByRole('menuitem', { name: 'Move to Interview' })).toHaveFocus();
    expect(within(menu).getByRole('menuitem', { name: 'Move to Offer' })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'Mark as rejected' })).toBeInTheDocument();
    expect(
      within(menu).queryByRole('menuitem', { name: 'Move to Wishlist' }),
    ).not.toBeInTheDocument();

    await user.click(within(menu).getByRole('menuitem', { name: 'Move to Interview' }));

    expect(onChange).toHaveBeenCalledWith('interview');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes with Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup();

    render(<StatusMenu status="interview" onChange={vi.fn()} />);

    const trigger = screen.getByRole('button', {
      name: 'Change status. Current status: Interview',
    });
    await user.click(trigger);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('does not offer a menu for a closed application', () => {
    render(<StatusMenu status="rejected" onChange={vi.fn()} />);

    expect(screen.getByText('Rejected')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('disables the trigger while a change is in flight', () => {
    render(<StatusMenu status="applied" onChange={vi.fn()} disabled />);

    expect(
      screen.getByRole('button', { name: 'Change status. Current status: Applied' }),
    ).toBeDisabled();
  });
});
