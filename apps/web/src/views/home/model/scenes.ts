export type SceneScreen = 'pick' | 'letter' | 'lock' | 'read';

export type Scene = {
  title: string;
  body: string[];
  screen: SceneScreen;
};

export const scenes: Scene[] = [
  { title: '문득 떠오른 얼굴', body: ['고마운 사람이 생각난', '바로 그 순간,'], screen: 'pick' },
  {
    title: '한 줄씩 적은 진심',
    body: ['말로는 못 했던 이야기를', '천천히 편지에 담아요.'],
    screen: 'letter',
  },
  {
    title: '뜻밖에 도착한 편지',
    body: ['생각지도 못한 날,', '그 마음이 상대에게 닿아요.'],
    screen: 'lock',
  },
  {
    title: '답장으로 이어지는 고마움',
    body: ['고마움을 받은 사람은', '또 다른 고마움을 전해요.'],
    screen: 'read',
  },
];
