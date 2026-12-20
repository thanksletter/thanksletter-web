import { clearSuspension, readUserId, saveUser, suspend } from '@/entities/user';

export function signIn(
  name: string,
  suspended: boolean,
  userSeq: number | null = null,
  uid: string | null = null,
) {
  saveUser(name.trim(), userSeq, uid);
  readUserId();
  if (suspended) suspend();
  else clearSuspension();
}
