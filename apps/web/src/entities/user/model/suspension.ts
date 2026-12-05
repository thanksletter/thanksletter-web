'use client';

const DAY = 24 * 60 * 60 * 1000;

export type Suspension = {
  reason: string;
  detail: string;
  level: number;
  startedAt: number;
  endsAt: number | null;
  appeal: { text: string; submittedAt: number } | null;
};

export function demoSuspension(now = Date.now()): Suspension {
  return {
    reason: '부적절한 편지 신고 누적',
    detail: '최근 보낸 편지에 욕설과 비방이 담겼다는 신고가 여러 차례 접수됐어요.',
    level: 1,
    startedAt: now,
    endsAt: now + 7 * DAY,
    appeal: null,
  };
}
