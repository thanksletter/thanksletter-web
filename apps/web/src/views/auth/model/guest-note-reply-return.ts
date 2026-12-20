import { GUEST_NOTE_REPLY_PARAM, routes } from '@/shared/config/routes';

export function guestNoteReplyReturn(back: string | null) {
  if (back === null) return null;
  const url = new URL(back, location.href);
  const isReply =
    url.origin === location.origin &&
    url.pathname === routes.guestNote &&
    url.searchParams.has(GUEST_NOTE_REPLY_PARAM);
  return isReply ? url.pathname + url.search + url.hash : null;
}
