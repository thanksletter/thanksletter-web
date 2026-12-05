import { closeLink, reopenLink } from '@/entities/letter';

export function useStopSharing() {
  return {
    stop: (code: string) => closeLink(code),
    reopen: (code: string) => reopenLink(code),
  };
}
