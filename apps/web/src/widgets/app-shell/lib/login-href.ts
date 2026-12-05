import { routes } from '@/shared/config/routes';

const NO_RETURN: string[] = [routes.home, routes.about];

export function loginHref(pathname: string, search = '') {
  if (NO_RETURN.includes(pathname) || pathname.startsWith(routes.login)) return routes.login;
  return `${routes.login}?next=${encodeURIComponent(pathname + search)}`;
}
