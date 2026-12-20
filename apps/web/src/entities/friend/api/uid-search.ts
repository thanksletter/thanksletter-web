export type UidMatch = { userSeq: string; name: string };

export class UidSearchNotReadyError extends Error {
  constructor() {
    super('UID 검색 API가 아직 준비되지 않았어요.');
    this.name = 'UidSearchNotReadyError';
  }
}

export const UID_PATTERN = /^[A-Z0-9]{6}$/;

export const normalizeUid = (value: string) => value.trim().replace(/^#/, '').toUpperCase();

export function findUserByUid(uid: string): Promise<UidMatch | null> {
  void uid;
  return Promise.reject(new UidSearchNotReadyError());
}
