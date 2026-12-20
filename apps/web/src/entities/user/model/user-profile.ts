export type UserProfile = {
  userSeq: number;
  uid: string;
  nickname: string;
  profileImageUrl: string | null;
  profileImageFileId: string | null;
  friendListPublic: boolean;
  invitationAutoFriend: boolean;
  termsAgreed: boolean;
};
