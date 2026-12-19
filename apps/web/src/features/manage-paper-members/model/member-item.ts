export type MemberItem = {
  key: string;
  avatarName: string;
  name: string;
  tone: number;
  sub: string;
  maker: boolean;
  actionLabel: string;
  onAction: (() => void) | null;
  busy?: boolean;
};

export type MembersDialogClasses = { label: string; list: string; row: string; name: string };
