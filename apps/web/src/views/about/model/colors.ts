export type SwatchTone = 'sky' | 'white' | 'heart' | 'pastel' | 'ink';

export type BrandColor = {
  swatch: SwatchTone;
  name: string;
  text: string;
};

export const brandColors: BrandColor[] = [
  {
    swatch: 'sky',
    name: '하늘색',
    text: '맑은 날 날려 보낸 종이비행기처럼 부담 없이 가벼운 마음을 담았어요',
  },
  {
    swatch: 'white',
    name: '흰색',
    text: '아무것도 꾸미지 않은 편지지, 있는 그대로의 진심을 담았어요',
  },
  { swatch: 'heart', name: '하트 빨강', text: '한 화면에 한 곳만, 마음이 담긴 자리에만 사용해요' },
  {
    swatch: 'pastel',
    name: '파스텔',
    text: '롤링 페이퍼에 모인 여러 사람의 서로 다른 색을 표현해요',
  },
  { swatch: 'ink', name: '짙은 남색', text: '글자에는 검정 대신 부드러운 남색을 사용해요' },
];
