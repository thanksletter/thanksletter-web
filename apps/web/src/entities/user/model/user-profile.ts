export type PaperGuide = 'WELCOME' | 'COACH' | 'SHARE';

export type NotificationSettingType =
  'POST_IT_RECEIVED' | 'FRIEND_REQUEST_RECEIVED' | 'NOTE_RECEIVED';

export type UserProfile = {
  userSeq: number;
  uid: string;
  nickname: string;
  profileImageUrl: string | null;
  profileImageFileId: string | null;
  friendListPublic: boolean;
  invitationAutoFriend: boolean;
  noteNotification: boolean;
  friendRequestNotification: boolean;
  postItNotification: boolean;
  termsAgreed: boolean;
  statusMessage?: string | null;
  joinedAt?: string | null;
  paperWelcomeSeen?: boolean;
  paperCoachSeen?: boolean;
  paperShareSeen?: boolean;
};
