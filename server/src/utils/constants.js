export const APPLICATION_STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];

export const STATUS_TRANSITIONS = {
  wishlist: ['applied', 'rejected'],
  applied: ['interview', 'offer', 'rejected'],
  interview: ['offer', 'rejected'],
  offer: ['rejected'],
  rejected: [],
};
