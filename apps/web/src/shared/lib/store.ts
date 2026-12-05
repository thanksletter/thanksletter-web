export function readJSON<T>(
  key: string,
  fallback: () => T,
  validate: (value: unknown) => boolean = (value) => value !== null,
): T {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return validate(saved) ? (saved as T) : fallback();
  } catch {
    return fallback();
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
