import type { Tone } from './tone';

export type MiniNoteData = {
  tone: Tone;
  text: string;
  name: string;
};

export const miniNotes: MiniNoteData[] = [
  { tone: 'yellow', text: '덕분에 많이 배웠어요', name: '수아' },
  { tone: 'pink', text: '떡볶이 잊지 못해요', name: '민준' },
  { tone: 'mint', text: '첫 회의 고마웠어요', name: '하준' },
  { tone: 'sky', text: '다음엔 제가 커피!', name: '지민' },
  { tone: 'yellow', text: '건강하세요!', name: '채원' },
];
