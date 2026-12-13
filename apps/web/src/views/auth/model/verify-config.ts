import { routes } from '@/shared/config/routes';

export type Step = 'phone' | 'code' | 'done';
export type From = 'signup' | 'send' | 'load';

export const DEMO_CODE = '482193';
export const TAKEN_NUMBER = '01000000000';
export const INITIAL_PHONE = '010-1234-5678';
export const PHONE_LENGTH = 11;
export const CODE_LENGTH = 6;
export const EXPIRE_SECONDS = 180;
export const RESEND_SECONDS = 30;
export const WARN_SECONDS = 30;
export const MAX_ATTEMPTS = 5;
export const AUTOFILL_DELAY = 1100;
export const AUTOFILL_STEP = 90;
export const COMPLETE_DELAY = 600;
export const SEND_NEXT = `${routes.write}?step=confirm`;

export const EXIT_TO: Record<From, string> = {
  send: routes.write,
  load: routes.letterbox,
  signup: routes.home,
};

export const REASONS: Record<From, string> = {
  signup: '처음 한 번만 인증하면 돼요.',
  send: '편지를 보내려면 처음 한 번 휴대폰 번호 인증이 필요해요.',
  load: '이 번호로 온 편지가 편지함에 모여요.',
};

export const CHIPS: Record<From, string> = {
  signup: '새 편지 2통',
  send: '엄마에게 보낼 편지 1통',
  load: '새 편지 2통',
};

export const toFrom = (param: string | null): From =>
  param === 'send' || param === 'signup' ? param : 'load';

export function clock(seconds: number) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}
