export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  role: { name: string; label: string } | null;
  permissions: string[];
  telegram?: { linked: boolean; pending: boolean; username: string | null; linked_at: string | null } | null;
}

export function hasPermission(user: AuthenticatedUser, permission: string): boolean {
  return user.is_active && user.permissions.includes(permission);
}

export function canAccessPath(user: AuthenticatedUser, path: string): boolean {
  if (path === '/') return hasPermission(user, 'dashboard.view');
  if (path === '/buyback' || path.startsWith('/buyback/')) {
    return hasPermission(user, 'trade_in.create');
  }
  if (path === '/trade-in-orders' || path.startsWith('/trade-in-orders/')) {
    return hasPermission(user, 'trade_in.view') || hasPermission(user, 'trade_in.create');
  }
  if (path === '/prices' || path.startsWith('/prices/')) {
    return hasPermission(user, 'trade_in.view') || hasPermission(user, 'trade_in.create');
  }
  if (path === '/data' || path.startsWith('/data/')) {
    return hasPermission(user, 'settings.manage');
  }
  if (path === '/employees' || path.startsWith('/employees/')) {
    return hasPermission(user, 'employee.view');
  }
  return false;
}

export function firstAuthorizedPath(user: AuthenticatedUser): string | null {
  return ['/', '/buyback', '/trade-in-orders', '/prices', '/employees', '/data'].find((path) => canAccessPath(user, path)) ?? null;
}
