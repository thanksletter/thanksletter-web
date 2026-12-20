export const routes = {
  home: '/',
  about: '/about',
  inquiry: '/inquiry',
  inquiryWrite: '/inquiry/write',
  login: '/login',
  loginTerms: '/login/terms',
  welcome: '/login/welcome',
  write: '/write',
  drafts: '/drafts',
  letterbox: '/letterbox',
  trash: '/letterbox/trash',
  friends: '/friends',
  friendsInvite: '/friends/invite',
  letter: '/letter',
  guestNote: '/guest-note',
  rolling: '/rolling',
  account: '/account',
  accountLeave: '/account/leave',
  accountBlocked: '/account/blocked',
  suspended: '/account/suspended',
  terms: '/terms',
  privacy: '/privacy',
} as const;

export const DRAFT_PARAM = 'draft';

export const SIGN_UP_REFERRER = 'signup';

export const GUEST_NOTE_REPLY_PARAM = 'reply';
