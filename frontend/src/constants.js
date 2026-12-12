export const SITE_STATUSES = ['ACTIVE', 'PAUSED', 'COMPLETED'];
export const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const ISSUE_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

export const label = (v) => v.charAt(0) + v.slice(1).toLowerCase().replace('_', ' ');

export const canManageSite = (user, site) => !!user && (user.role === 'ADMIN' || site.ownerId === user.id);
export const canManageIssue = (user, issue) =>
  !!user && (user.role === 'ADMIN' || issue.author.id === user.id || issue.site.ownerId === user.id);

export const formatDate = (iso) => new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' });
