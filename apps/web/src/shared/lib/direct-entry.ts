import { routes } from '@/shared/config/routes';

const PUBLIC_PAGES: string[] = [
  routes.home,
  routes.write,
  routes.login,
  routes.about,
  routes.terms,
  routes.privacy,
];

const KNOWN_PAGES: string[] = Object.values(routes);

const SHARED_LINKS: Record<string, string> = {
  [routes.letter]: 'code',
  [routes.rolling]: 'link',
  [routes.friendsInvite]: 'code',
  [routes.guestNote]: 'token',
};

export function isDirectEntryAllowed(pathname: string, search: string) {
  if (PUBLIC_PAGES.includes(pathname) || !KNOWN_PAGES.includes(pathname)) return true;
  const param = SHARED_LINKS[pathname];
  return Boolean(param && new URLSearchParams(search).get(param));
}
