import type { Tone } from './tone';

export type Face = {
  tone: Tone;
  initial: string;
};

export const faces: Face[] = [
  { tone: 'sky', initial: '수' },
  { tone: 'pink', initial: '민' },
  { tone: 'mint', initial: '하' },
  { tone: 'yellow', initial: '지' },
  { tone: 'sky', initial: '채' },
];
