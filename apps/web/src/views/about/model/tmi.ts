export type TmiTone = 'mint' | 'pink' | 'cream';

export type TmiCardData = {
  tone: TmiTone;
  title: string;
  text: string;
};

export const tmiCards: TmiCardData[] = [
  {
    tone: 'pink',
    title: '세 가지 휴대폰 크기로 확인',
    text: '모든 화면은 375×667, 390×844, 430×932 세 가지 휴대폰 크기에서 확인해요.',
  },
  {
    tone: 'cream',
    title: '키보드에 가리지 않게',
    text: '휴대폰에서 포스트잇을 작성할 때 키보드가 올라오면, 포스트잇이 가려지지 않도록 위치를 다시 조정해요.',
  },
  {
    tone: 'mint',
    title: '미니맵은 잠시만',
    text: '롤링 페이퍼의 미니맵은 화면을 이동할 때만 나타났다가 2.5초 뒤에 사라져요. 계속 표시하면 종이를 가리기 때문이에요.',
  },
  {
    tone: 'pink',
    title: '겹치는 버튼 정리',
    text: '휴대폰에서 확대 버튼과 미니맵이 겹쳐 보여서, 둘 다 크기를 조금씩 줄였어요.',
  },
  {
    tone: 'cream',
    title: '단축키 지원',
    text: '포스트잇 작성 중 Alt+Enter를 누르면 바로 붙어요. Esc는 취소, Delete는 삭제예요.',
  },
  {
    tone: 'mint',
    title: '설정 버튼은 맨 오른쪽',
    text: '설정 버튼은 어느 화면에서든 같은 줄의 맨 오른쪽에 배치해요. 위치를 찾느라 고민하지 않도록 하기 위해서예요.',
  },
];

export const moreTmiCards: TmiCardData[] = [
  {
    tone: 'pink',
    title: '회색 상자 제거',
    text: '여러 명의 프로필이 겹친 아바타 뒤에 회색 상자가 있었는데, 답답해 보여서 삭제했어요.',
  },
  {
    tone: 'cream',
    title: '한 곳만 예외',
    text: '버튼은 항상 내용 바로 아래에 배치하지만, 번호 인증 화면만 예외로 하단에 고정했어요. 숫자를 입력하는 화면에서는 그 방식이 더 편리하기 때문이에요.',
  },
  {
    tone: 'mint',
    title: '옆으로 넘기기',
    text: '휴대폰에서 카드가 세로로 길게 쌓여 불편하다는 의견을 듣고, 옆으로 넘기는 방식으로 변경했어요. PC에서는 마우스 휠과 드래그로도 이동할 수 있어요.',
  },
  {
    tone: 'pink',
    title: '구름 위치 조정',
    text: '랜딩 첫 화면의 구름이 "고마운 마음을, 늦지 않게 전해요" 문구를 가려서 화면 가장자리로 옮겼어요.',
  },
  {
    tone: 'cream',
    title: '포스터는 레이어로',
    text: '소개 포스터는 일러스트레이터에서 섹션마다 레이어를 하나씩 쌓아 그렸어요. 자간도 글자 크기마다 따로 조정했어요.',
  },
  {
    tone: 'mint',
    title: '글자 하나까지',
    text: '"전해봐요"는 "전해 봐요"로, "데워요"는 "따뜻하게 해요"로 수정했어요. 문장 하나도 여러 번 다듬었어요.',
  },
];
