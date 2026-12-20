import { routes } from '@/shared/config/routes';

const SHARED_LINKS: Record<string, string> = {
  [routes.letter]: 'code',
  [routes.rolling]: 'link',
  [routes.friendsInvite]: 'code',
  [routes.guestNote]: 'token',
};

export function isDirectEntryAllowed(pathname: string, search: string) {
  if (pathname === routes.home || pathname === routes.write) return true;
  const param = SHARED_LINKS[pathname];
  return Boolean(param && new URLSearchParams(search).get(param));
}
