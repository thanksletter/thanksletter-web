import type { Tone } from './tone';

export type Pick = {
  tone: Tone;
  initial: string;
  name: string;
  on?: boolean;
};

export const picks: Pick[] = [
  { tone: 'sky', initial: '채', name: '채원', on: true },
  { tone: 'pink', initial: '엄', name: '엄마' },
  { tone: 'mint', initial: '도', name: '도윤 팀장' },
  { tone: 'yellow', initial: '수', name: '수아' },
];
