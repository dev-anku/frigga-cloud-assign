export const applicationKeys = {
  all: ['applications'],
  lists: () => ['applications', 'list'],
  list: (params) => ['applications', 'list', params],
  detail: (id) => ['applications', 'detail', id],
};

export const dashboardKeys = {
  all: ['dashboard'],
  summary: ['dashboard', 'summary'],
  activity: (weeks) => ['dashboard', 'activity', weeks],
  followUps: ['dashboard', 'followups'],
};
