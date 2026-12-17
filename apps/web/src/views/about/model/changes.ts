export type ChangeSideData = { image: string } | { quote: string };

export type Change = {
  before: ChangeSideData;
  after: ChangeSideData;
  title: string;
  text: string;
};

export const changes: Change[] = [
  {
    before: { image: '/images/brand/plane-before.svg' },
    after: { image: '/images/mascot/plane-happy.svg' },
    title: '비행기 색',
    text: '처음에는 전체적으로 짙은 색을 사용했어요. 다소 무거워 보인다는 의견을 듣고 연한 하늘색으로 변경했어요.',
  },
  {
    before: { quote: '＋ 포스트잇 붙이기' },
    after: { quote: '원하는 위치를 두 번 누르기' },
    title: '포스트잇 붙이는 방법',
    text: '버튼을 누른 뒤 위치를 고르는 번거로운 방식에서, 붙이고 싶은 위치를 두 번 누르는 직관적인 방식으로 변경했어요. 실제 종이에 붙이는 느낌에 가까워요.',
  },
  {
    before: { quote: '날아오고, 튕기고, 반짝이고' },
    after: { quote: '그림 한 장' },
    title: '움직임은 최소한으로',
    text: '메인 화면에 여러 애니메이션을 넣어 보았지만, 난잡하고 글을 읽는 데 방해였어요. 지금은 움직임을 최대한 줄이고 한 장의 이미지로 정리했어요.',
  },
];
