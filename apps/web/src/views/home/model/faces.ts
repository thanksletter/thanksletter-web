import type { Tone } from './tone';

export type Face = {
  tone: Tone;
  initial: string;
};

export const faces: Face[] = [
  { tone: 'yellow', initial: '수' },
  { tone: 'pink', initial: '민' },
  { tone: 'mint', initial: '하' },
  { tone: 'sky', initial: '지' },
  { tone: 'peach', initial: '채' },
];
