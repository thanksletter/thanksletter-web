import { readJSON, writeJSON } from '@/shared/lib/store';

import { type Letter } from '../model/letter';

const READ_KEY = 'thanksletter.demo.read';

export const INBOX: Letter[] = [
  {
    code: '8F2k',
    from: { name: '지민', uid: 'jimin.k', tone: 2 },
    to: { name: '채원', self: true },
    body: '채원아, 봄에 이사할 때 퇴근하고 바로 와서 짐 같이 싸 줘서 고마워. 혼자였으면 그날 안에 절대 못 끝냈을 거야.\n\n다 정리하고 바닥에 앉아서 컵라면 먹으면서 수다 떨던 거 아직도 생각나.\n\n올해도 고마웠어. 내년에도 잘 부탁해!',
    date: '2026년 12월 24일',
    short: '오늘',
  },
  {
    code: 'm0Mz',
    from: { name: '엄마', uid: 'thank_10001', tone: 1 },
    to: { name: '채원', self: true },
    body: '우리 딸, 올해도 바쁜데 주말마다 전화해 줘서 고마워. 목소리 들으면 하루가 든든해.\n\n감기 조심하고, 설에는 맛있는 거 해 놓을게.',
    date: '2026년 12월 24일',
    short: '오늘',
  },
  {
    code: 't3Am',
    from: { name: '김도윤 팀장', uid: 'doyun.kim', tone: 5 },
    to: { name: '채원', self: true },
    body: '채원 님, 하반기 출시 준비하면서 늦게까지 같이 고민해 줘서 고마워요. 덕분에 팀 모두 한 해를 잘 마무리했습니다.\n\n내년에도 잘 부탁해요.',
    date: '2026년 12월 23일',
    short: '어제',
  },
  {
    code: 's9Ua',
    from: { name: '수아', uid: 'sua_0303', tone: 3 },
    to: { name: '채원', self: true },
    body: '언니, 시험 기간에 매일 응원 문자 보내 줘서 진짜 힘이 됐어. 합격하면 제일 먼저 밥 살게!',
    date: '2026년 12월 20일',
    short: '12월 20일',
  },
  {
    code: 'j7Mn',
    from: { name: '민준', uid: 'minjun.c', tone: 6 },
    to: { name: '채원', self: true },
    body: '동아리 송년회 준비 혼자 다 맡아 줘서 고마워. 다들 올해 제일 재밌었대.',
    date: '2026년 12월 18일',
    short: '12월 18일',
  },
  {
    code: 'p5Qe',
    from: { name: '하준', uid: 'hajun.p', tone: 4 },
    to: { name: '채원', self: true },
    body: '채원아, 이사 선물로 준 화분 아직 잘 키우고 있어. 볼 때마다 생각나서 고마워.',
    date: '2026년 12월 15일',
    short: '12월 15일',
  },
];

const DEFAULT_READ = ['t3Am', 's9Ua', 'j7Mn', 'p5Qe'];

function readList() {
  return readJSON<string[]>(READ_KEY, () => DEFAULT_READ);
}

export const isRead = (code: string) => readList().includes(code);

export function markRead(code: string) {
  if (isRead(code)) return;
  writeJSON(READ_KEY, [code, ...readList()]);
}
