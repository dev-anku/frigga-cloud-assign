export const PIPELINE_STATUSES = ['wishlist', 'applied', 'interview', 'offer'];
export const ALL_STATUSES = [...PIPELINE_STATUSES, 'rejected'];

export const STATUS_LABELS = {
  wishlist: 'Wishlist',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

export const STATUS_TRANSITIONS = {
  wishlist: ['applied', 'rejected'],
  applied: ['interview', 'offer', 'rejected'],
  interview: ['offer', 'rejected'],
  offer: ['rejected'],
  rejected: [],
};

export function canTransition(from, to) {
  if (!from || !to || from === to) {
    return false;
  }

  return (STATUS_TRANSITIONS[from] ?? []).includes(to);
}

export const STATUS_DOT_CLASS = {
  wishlist: 'bg-status-wishlist',
  applied: 'bg-status-applied',
  interview: 'bg-status-interview',
  offer: 'bg-status-offer',
  rejected: 'bg-status-rejected',
};

export const STATUS_TEXT_CLASS = {
  wishlist: 'text-status-wishlist',
  applied: 'text-status-applied',
  interview: 'text-status-interview',
  offer: 'text-status-offer',
  rejected: 'text-status-rejected',
};

export const STATUS_BORDER_CLASS = {
  wishlist: 'border-status-wishlist',
  applied: 'border-status-applied',
  interview: 'border-status-interview',
  offer: 'border-status-offer',
  rejected: 'border-status-rejected',
};
