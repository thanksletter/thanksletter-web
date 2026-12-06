const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  INVALID_LOGIN_STATE: '로그인 요청이 올바르지 않아요. 다시 로그인해 주세요.',
  INVALID_SOCIAL_LOGIN_CODE: '카카오 로그인 정보가 올바르지 않아요. 다시 로그인해 주세요.',
  SOCIAL_NICKNAME_REQUIRED: '카카오 닉네임 제공에 동의해야 가입할 수 있어요.',
  WITHDRAWN_USER: '탈퇴한 계정이에요.',
  UNDER_14_USER: '만 14세 미만은 이용할 수 없어요.',
  SOCIAL_LOGIN_UNAVAILABLE: '카카오 로그인에 문제가 있어요. 잠시 후 다시 시도해 주세요.',
  REQUEST_IN_PROGRESS: '로그인을 처리하고 있어요. 잠시 후 다시 시도해 주세요.',
};

const DEFAULT_LOGIN_ERROR = '로그인하지 못했어요. 다시 시도해 주세요.';

export const loginErrorMessage = (code: string) =>
  LOGIN_ERROR_MESSAGES[code] ?? DEFAULT_LOGIN_ERROR;
