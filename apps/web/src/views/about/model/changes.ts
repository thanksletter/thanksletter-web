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
    text: '처음에는 아랫면이 진한 파란색이었어요. 다소 무서워 보인다는 의견을 듣고 연한 하늘색으로 변경했어요.',
  },
  {
    before: { quote: '＋ 포스트잇 붙이기' },
    after: { quote: '원하는 위치를 두 번 누르기' },
    title: '포스트잇 붙이는 방법',
    text: '버튼을 누른 뒤 위치를 고르던 방식에서, 붙이고 싶은 위치를 바로 두 번 누르는 방식으로 변경했어요. 실제 종이에 붙이는 느낌에 더 가까워요.',
  },
  {
    before: { quote: '날아오고, 튕기고, 반짝이고' },
    after: { quote: '그림 한 장' },
    title: '움직임은 최소한으로',
    text: '첫 화면에 여러 애니메이션을 넣어 보았지만, 글을 읽는 데 방해가 되었어요. 지금은 움직임을 줄이고 그림 한 장으로 정리했어요.',
  },
];
