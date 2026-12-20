const waiting = new Set<string>();
const tracked = new Set<Set<string>>();

export const friendChange = (friendId: string) => `friend:${friendId}`;

export const requestChange = (requestId: string) => `request:${requestId}`;

export function holdChange(change: string) {
  waiting.add(change);
  tracked.forEach((hidden) => hidden.add(change));
}

export function undoChange(change: string) {
  waiting.delete(change);
  tracked.forEach((hidden) => hidden.delete(change));
}

export function settleChange(change: string) {
  waiting.delete(change);
}

export function trackChanges() {
  const hidden = new Set(waiting);
  tracked.add(hidden);
  return { hidden, stop: () => tracked.delete(hidden) };
}
