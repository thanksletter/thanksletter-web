import { clearSuspension, readUserId, saveUser, suspend } from '@/entities/user';

export function signIn(name: string, suspended: boolean) {
  saveUser(name.trim());
  readUserId();
  if (suspended) suspend();
  else clearSuspension();
}
