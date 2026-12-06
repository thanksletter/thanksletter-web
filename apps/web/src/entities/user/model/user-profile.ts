export type UserProfile = {
  userSeq: number;
  nickname: string;
  profileImageUrl: string | null;
  friendListPublic: boolean;
  invitationAutoFriend: boolean;
  phoneVerified: boolean;
};
