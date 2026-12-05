export type TocEntry = {
  target: string;
  label: string;
  children?: TocEntry[];
};

export const tocEntries: TocEntry[] = [
  { target: 'about-start', label: '1. 왜 만들었나요?' },
  { target: 'about-color', label: '2. 색은 어떻게 정했나요?' },
  { target: 'about-plane', label: '3. 캐릭터는 어떻게 나왔나요?' },
  { target: 'about-design', label: '4. 디자인에 담은 고민' },
  {
    target: 'about-making',
    label: '5. 어떻게 변화해 왔나요?',
    children: [
      { target: 'about-plan', label: '5-1. 기획' },
      { target: 'about-change', label: '5-2. 화면' },
      { target: 'about-detail', label: '5-3. 세부 사항' },
    ],
  },
  { target: 'about-hard', label: '6. 무엇이 가장 어려웠나요?' },
  { target: 'about-promo', label: '7. 어떻게 알리고 있나요?' },
];
