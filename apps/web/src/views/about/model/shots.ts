export type Shot = {
  src: string;
  alt: string;
  caption: string;
};

export const startShots: Shot[] = [
  {
    src: '/images/story/moments.jpg',
    alt: '엄마, 남편, 동료, 동생, 아빠, 친구에게 고마웠던 순간을 담은 카드 여섯 장',
    caption: '랜딩에 담은 일상 속 감사한 순간',
  },
];

export const designShots: Shot[] = [
  {
    src: '/images/story/header-before.jpg',
    alt: 'Thanks. 글자 로고와 편지함, 편지 쓰기, 주소록 글자 메뉴가 있는 예전 헤더',
    caption: '그때. "Thanks." 글자 로고와 글자 메뉴',
  },
  {
    src: '/images/story/header-after.jpg',
    alt: '종이비행기 마크와 Thanks Letter 로고, 편지함과 롤링 페이퍼 아이콘이 있는 지금 헤더',
    caption: '지금. 종이비행기 마크와 아이콘 메뉴',
  },
  {
    src: '/images/promo/poster-v1.jpg',
    alt: '하늘색 배경에 Thanks Letter 글자와 종이비행기 캐릭터가 있는 소개 포스터 윗부분',
    caption: '브랜드 톤을 한 장에 정리한 소개 포스터',
  },
];

export const promoCardShots: Shot[] = [
  {
    src: '/images/promo/brand-cover.jpg',
    alt: 'Thanks Letter 로고와 종이비행기 캐릭터가 있는 브랜드 소개 첫 장',
    caption: '브랜드 소개 카드 첫 장',
  },
  {
    src: '/images/promo/log-cover.jpg',
    alt: 'Thanks Letter가 변화해 온 과정을 소개하는 디자인 과정 첫 장',
    caption: '디자인 과정 카드 첫 장',
  },
];

export const promoComicShots: Shot[] = [
  {
    src: '/images/promo/comic-storyboard.jpg',
    alt: '아침 식탁, 회사, 퇴근길, 저녁 식탁으로 이어지는 네 컷 만화 콘티',
    caption: '네 컷 만화 콘티. 캐릭터 그림은 준비하고 있어요.',
  },
];
