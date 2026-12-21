import { shareTokenFrom } from '@/entities/rolling-paper';
import { routes } from '@/shared/config/routes';

const LINK_PARAM = 'link';

export function rollingLinkToken(back: string | null) {
  if (back === null) return null;
  const url = new URL(back, location.href);
  if (url.origin !== location.origin || url.pathname !== routes.rolling) return null;
  const link = url.searchParams.get(LINK_PARAM);
  return link ? shareTokenFrom(link) : null;
}
