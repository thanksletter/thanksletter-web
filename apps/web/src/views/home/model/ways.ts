export type WayScreen = 'letter' | 'rolling';

export type Way = {
  chip: string;
  ratio: string;
  title: string[];
  body: string[];
  items: string[];
  screen: WayScreen;
};

export const ways: Way[] = [
  {
    chip: '편지',
    ratio: '1 : 1',
    title: ['한 사람에게,', '조용히 건네는 진심'],
    body: ['고마운 한 사람을 떠올리며', '천천히 마음을 적어요.'],
    items: [
      '친구에게 바로 전하는 편지',
      '원하면 편지 링크를 문자로도',
      '원하면 사진도 함께',
      '받은 편지는 편지함에 차곡차곡',
    ],
    screen: 'letter',
  },
  {
    chip: '롤링 페이퍼',
    ratio: 'N : 1',
    title: ['여럿이 모여,', '함께 나누는 고마움'],
    body: ['팀, 친구, 가족이 한 장에', '각자의 마음을 붙여요.'],
    items: [
      '링크 하나로 함께할 사람 초대',
      '원하는 만큼 포스트잇 붙이기',
      '색과 모양, 배경까지 꾸미기',
      '새 포스트잇이 붙으면 알림',
    ],
    screen: 'rolling',
  },
];
