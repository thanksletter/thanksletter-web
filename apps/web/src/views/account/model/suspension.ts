import type { Suspension } from '@/entities/user';

const DAY = 24 * 60 * 60 * 1000;

export const SUSPEND_STEPS = ['7일', '30일', '영구'];

export type SuspendInfoItem = { label: string; main: string; sub: string };

export const monthDay = (time: number) =>
  new Date(time).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });

const fullDate = (time: number) =>
  new Date(time).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });

function describePeriod({ startedAt, endsAt }: Suspension) {
  if (endsAt === null) {
    return {
      period: '영구 정지',
      range: `${monthDay(startedAt)}부터`,
      release: '해제 예정일 없음',
      releaseNote: '영구 정지는 자동으로 해제되지 않아요.',
    };
  }
  return {
    period: `${Math.round((endsAt - startedAt) / DAY)}일`,
    range: `${monthDay(startedAt)}부터 ${monthDay(endsAt)}까지`,
    release: fullDate(endsAt),
    releaseNote: '기간이 끝나면 자동으로 해제돼요.',
  };
}

export function suspendInfo(suspension: Suspension): SuspendInfoItem[] {
  const info = describePeriod(suspension);
  return [
    { label: '정지 사유', main: suspension.reason, sub: suspension.detail },
    { label: '정지 기간', main: info.period, sub: info.range },
    { label: '해제 예정', main: info.release, sub: info.releaseNote },
  ];
}
