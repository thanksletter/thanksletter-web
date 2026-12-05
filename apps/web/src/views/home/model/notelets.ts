export type NoteletSlot = 1 | 2 | 3;

export type Notelet = {
  to: string;
  text: string;
  slot: NoteletSlot;
};

export const notelets: Notelet[] = [
  { to: 'To. 엄마', text: '아침마다 밥 차려 줘서 고마워요', slot: 1 },
  { to: 'To. 수아', text: '그날 고민 들어 줘서 고마웠어', slot: 2 },
  { to: 'To. 여보', text: '매일 배웅해 줘서 고마워', slot: 3 },
];
