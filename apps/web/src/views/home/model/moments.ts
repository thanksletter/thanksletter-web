export type MomentIconName = 'bowl' | 'sun' | 'cup' | 'box' | 'message' | 'phone';

export type Moment = {
  icon: MomentIconName;
  when: string[];
  title: string;
  body: string[];
  foot: string;
};

export const moments: Moment[] = [
  {
    icon: 'bowl',
    when: ['매일 아침밥을', '차려 주시는 엄마'],
    title: '“밥은 먹고 가.”',
    body: [
      '늦잠 잔 날에도 식탁에는',
      '늘 따뜻한 밥이 놓여 있었어요.',
      '그게 당연한 줄만 알았어요.',
    ],
    foot: '고맙다는 말은 한 번도 못 했어요.',
  },
  {
    icon: 'sun',
    when: ['출근길에 다정하게', '인사해 주는 남편'],
    title: '“오늘도 잘 다녀와.”',
    body: [
      '정신없이 신발을 신는 등 뒤로',
      '매일 같은 인사를 건네는 사람.',
      '그 말에 하루를 시작할 힘이 나요.',
    ],
    foot: '늘 ‘응’ 한마디로 대답했어요.',
  },
  {
    icon: 'cup',
    when: ['바쁜 날', '커피를 건네준 동료'],
    title: '“혼자 애쓰지 마요.”',
    body: [
      '지쳐서 말수가 줄어든 날,',
      '커피 한 잔과 함께 건넨 한마디.',
      '그 말에 다시 힘을 냈어요.',
    ],
    foot: '고맙다는 말은 아직 못 했어요.',
  },
  {
    icon: 'box',
    when: ['감기 걸린 날 말없이', '약을 챙겨 준 동생'],
    title: '“문 앞에 약 두고 갈게.”',
    body: ['퇴근길에 약국에 들러 준 동생.', '얼굴도 보지 않고', '조용히 돌아갔어요.'],
    foot: '밥 한번 산다는 말만 했어요.',
  },
  {
    icon: 'message',
    when: ['늦은 밤이면', '먼저 연락하시는 아빠'],
    title: '“데리러 갈까?”',
    body: ['다 큰 자식인데도', '늦는 날이면 꼭 문자가 와요.', '그 문자에 마음이 놓였어요.'],
    foot: '괜찮다는 말 말고는 아무 말도 못 했어요.',
  },
  {
    icon: 'phone',
    when: ['지친 밤', '먼저 전화해 준 친구'],
    title: '“무슨 일 있어?”',
    body: ['별일 없다고 했는데도', '말없이 고민을 들어 준 친구.', '끊고 나니 조금 괜찮아졌어요.'],
    foot: '밤이 늦어 고맙다는 말도 못 했어요.',
  },
];
