import { clearReturnTo, setReturnTo } from '@/entities/user';
import { routes } from '@/shared/config/routes';

const LEGACY_RETURN_KEY = 'thanksletter.demo.return';

export const returnAfterLogin = (url: string) => setReturnTo(url);

export function canceledReturn(saved: string | null) {
  if (!saved) return routes.home;
  const url = new URL(saved, location.href);
  url.searchParams.delete('action');
  return url.origin === location.origin ? url.pathname + url.search + url.hash : routes.home;
}

export const forgetReturn = () => clearReturnTo();

export function moveLegacyReturn() {
  try {
    const saved = localStorage.getItem(LEGACY_RETURN_KEY);
    if (saved === null) return;
    localStorage.removeItem(LEGACY_RETURN_KEY);
    const url = new URL(saved, location.href);
    if (url.origin === location.origin) setReturnTo(url.pathname + url.search + url.hash);
  } catch {
    return;
  }
}
