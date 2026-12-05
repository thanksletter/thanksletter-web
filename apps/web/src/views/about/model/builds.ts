export type Build = {
  src: string;
  width: number;
  height: number;
  label: string;
  icon?: boolean;
  sky?: boolean;
};

export const planeBuilds: Build[] = [
  {
    src: '/images/brand/plane-logo.svg',
    width: 200,
    height: 155,
    label: '로고의 종이비행기와 편지',
  },
  {
    src: '/images/brand/plane-shape.svg',
    width: 200,
    height: 142,
    label: '세 개의 면으로 단순하게',
  },
  { src: '/images/mascot/plane-happy.svg', width: 200, height: 155, label: '표정을 더해 캐릭터로' },
];

export const characterBuilds: Build[] = [
  {
    src: '/images/mascot/plane-happy.svg',
    width: 200,
    height: 155,
    label: '편지를 싣고 나는 기본 모습',
  },
  {
    src: '/images/mascot/plane-note.svg',
    width: 200,
    height: 155,
    label: '포스트잇을 나르는 롤링 페이퍼 모습',
  },
  {
    src: '/images/mascot/plane-fly-white.svg',
    width: 200,
    height: 65,
    label: '랜딩 첫 화면을 나는 모습',
    sky: true,
  },
];

export const iconBuilds: Build[] = [
  { src: '/images/mailbox.png', width: 128, height: 128, label: '편지함 아이콘', icon: true },
  {
    src: '/images/rolling-paper.png',
    width: 128,
    height: 128,
    label: '롤링 페이퍼 아이콘',
    icon: true,
  },
  { src: '/brand/logo-mark.png', width: 128, height: 128, label: '브라우저 탭 아이콘', icon: true },
];
