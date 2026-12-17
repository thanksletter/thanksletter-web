import type { Shot } from './shots';

export type TimelineEntry = {
  title: string;
  text: string;
  shots: Shot[];
  pair?: boolean;
};

export const timeline: TimelineEntry[] = [
  {
    title: '연말 감사 편지',
    text: '처음 아이디어는 한 해가 끝날 때 고마운 사람에게 마음을 담은 편지를 주고받는 서비스였어요. 편지는 문자로 링크를 보내는 방식이었어요.',
    shots: [
      {
        src: '/images/story/write-before.jpg',
        alt: '받는 사람과 편지 내용을 한 화면에서 입력하던 첫 편지 쓰기 화면',
        caption: '처음 편지 쓰기 화면. 받는 사람, 내용, 사진을 한 화면에서 입력',
      },
    ],
  },
  {
    title: '함께 쓰는 롤링 페이퍼',
    text: '여러 사람의 마음을 모으고 싶을 때도 있어요. 떠나는 동료나 정든 선생님에게 마음을 전하는 경우처럼요. 그래서 롤링 페이퍼 기능을 만들었어요.',
    shots: [
      {
        src: '/images/story/rolling-hub.jpg',
        alt: '롤링 페이퍼 목록 화면',
        caption: '롤링 페이퍼 목록. 내 롤링 페이퍼와 그룹 롤링 페이퍼',
      },
    ],
  },
  {
    title: '친구와 주소록을 하나로',
    text: '처음에는 친구와 주소록을 탭으로 나눴어요. 친구도 주소록도 결국 마음을 전할 사람이라 하나의 친구 목록으로 통합했어요.',
    shots: [
      {
        src: '/images/story/contacts-before.jpg',
        alt: '이름과 번호만 나열된 예전 주소록 화면',
        caption: '그때. 따로 있던 주소록',
      },
      {
        src: '/images/story/friends-after.jpg',
        alt: '친구와 받은 친구 요청이 한 목록에 있는 친구 화면',
        caption: '지금. 하나로 통합한 친구 목록',
      },
    ],
    pair: true,
  },
  {
    title: '연말에서 일상으로',
    text: "고마운 마음은 연말에만 전달하지 않아도 돼요. '연말 편지'라는 표현을 삭제하고, 일상의 고마움을 전달하도록 변경했어요.",
    shots: [
      {
        src: '/images/story/landing-before.jpg',
        alt: '연말 편지를 소개하던 예전 랜딩',
        caption: '그때. 연말 편지',
      },
      {
        src: '/images/story/landing-after.jpg',
        alt: '하늘색 배경에 종이비행기 캐릭터가 있는 지금 랜딩',
        caption: '지금. 고마운 마음을, 늦지 않게',
      },
    ],
    pair: true,
  },
];
