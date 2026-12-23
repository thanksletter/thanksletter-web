import { routes } from '@/shared/config/routes';

export const guestNoteLink = (linkToken: string) =>
  `${location.origin}${routes.guestNote}?token=${linkToken}`;
