import { routes } from '@/shared/config/routes';

export const inviteLink = (code: string) =>
  new URL(`${routes.friendsInvite}?code=${encodeURIComponent(code)}`, location.origin).href;
