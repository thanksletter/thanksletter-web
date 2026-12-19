import { clearSuspension, readUserId, saveUser, suspend } from '@/entities/user';

export function signIn(name: string, suspended: boolean, userSeq: number | null = null) {
  saveUser(name.trim(), userSeq);
  readUserId();
  if (suspended) suspend();
  else clearSuspension();
}
