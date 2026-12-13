import type { Tone } from './tone';

export type BoardNoteSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type BoardNoteData = {
  tone: Tone;
  text: string[];
  name: string;
  slot: BoardNoteSlot;
};

export const boardNotes: BoardNoteData[] = [
  {
    tone: 'yellow',
    text: ['덕분에 정말', '많이 배웠어요.', '어디서든 응원할게요!'],
    name: '수아',
    slot: 1,
  },
  {
    tone: 'pink',
    text: ['야근하던 밤에', '사 주신 떡볶이,', '잊지 못할 거예요.'],
    name: '민준',
    slot: 2,
  },
  { tone: 'mint', text: ['첫 회의 때', '긴장 풀어 주셔서', '감사했어요.'], name: '하준', slot: 3 },
  { tone: 'sky', text: ['다음엔 제가', '커피 살게요!'], name: '지민', slot: 4 },
  { tone: 'peach', text: ['팀장님 같은', '선배가 되고', '싶어요.'], name: '채원', slot: 5 },
  {
    tone: 'lavender',
    text: ['바쁠 때도 먼저', '챙겨 주셔서', '고마웠어요.'],
    name: '서준',
    slot: 6,
  },
  { tone: 'cream', text: ['새로운 곳에서도', '늘 건강하세요!'], name: '예린', slot: 7 },
];
