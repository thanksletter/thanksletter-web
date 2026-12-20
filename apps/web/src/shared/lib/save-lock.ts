const saving = new Set<string>();

export const SAVE_BUSY = '저장하고 있어요. 잠시 후 다시 시도해 주세요.';

export class SaveBusyError extends Error {
  constructor() {
    super(SAVE_BUSY);
  }
}

export async function withSaveLock<T>(key: string, task: () => Promise<T>) {
  if (saving.has(key)) throw new SaveBusyError();
  saving.add(key);
  try {
    return await task();
  } finally {
    saving.delete(key);
  }
}
