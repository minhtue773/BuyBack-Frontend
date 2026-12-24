import 'server-only';

import { cache } from 'react';
import { backendApi } from '@/lib/backend-api';
import type { AuthenticatedUser } from '@/lib/auth-types';
import { firstAuthorizedPath, hasPermission } from '@/lib/auth-types';
import { redirect } from 'next/navigation';

export const getCurrentUser = cache(async (): Promise<AuthenticatedUser | null> => {
  const result = await backendApi<{ user: AuthenticatedUser }>(
    '/auth/me',
    { method: 'GET', cache: 'no-store' },
    { clearSessionOnUnauthorized: false }
  );

  return result.success && result.data?.user ? result.data.user : null;
});

export async function requirePermission(permission: string): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login?session=expired');
  if (!hasPermission(user, permission)) {
    redirect(firstAuthorizedPath(user) ?? '/login?forbidden=1');
  }
  return user;
}
