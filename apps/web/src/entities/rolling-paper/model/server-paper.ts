import type { PaperBg, PaperPaint, PaperPattern, RollingNote } from './paper';

export type ServerPaperType = 'PERSONAL' | 'GROUP';

export type PostItResponse = {
  postItId: string;
  authorName: string;
  authorUserSeq: number | null;
  mine: boolean;
  content: string;
  colorCode: string;
  displayStyle: string;
  textSize: string;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  rotation: number;
};

export type PaperDetailResponse = {
  rollingPaperId: string;
  paperType: ServerPaperType;
  title: string;
  description: string | null;
  backgroundColor: string;
  backgroundPattern: string;
  shareToken: string | null;
  owner: boolean;
  ownerNickname?: string;
  postIts: PostItResponse[];
};

export type PaperSummaryResponse = Omit<PaperDetailResponse, 'shareToken' | 'postIts'> & {
  rollingPaperSeq: number;
  postIts: Pick<PostItResponse, 'postItId' | 'authorName' | 'mine' | 'colorCode'>[];
};

export type PaperMemberResponse = { userSeq: number; nickname: string; owner: boolean };

export type ShareLinkResponse = { shareToken: string; shortUrl: string };

export type SharedOwnerFriendResponse = { friendAdded: boolean; ownerNickname: string };

export type SharePreviewResponse = {
  rollingPaperId: string;
  title: string;
  ownerUserSeq: number;
  ownerNickname: string;
  memberCount: number;
  member: boolean;
  passwordRequired: boolean;
};

export type PaperInviteResponse = {
  invitationSeq: number;
  rollingPaperId: string;
  title: string;
  inviterUserSeq: number;
  inviterNickname: string;
  memberCount: number;
};

export type NoteContent = Pick<
  RollingNote,
  'text' | 'color' | 'style' | 'size' | 'width' | 'height'
>;

export type NoteLayout = Pick<RollingNote, 'x' | 'y' | 'tilt'>;

export type PaperFields = { title: string; desc: string; background: PaperBg };

export const toBackground = (color: string, pattern: string): PaperBg => ({
  paint: color.toLowerCase() as PaperPaint,
  pattern: pattern.toLowerCase() as PaperPattern,
});

export const toNote = (postIt: PostItResponse): RollingNote => ({
  id: postIt.postItId,
  author: postIt.authorName,
  authorUserSeq: postIt.authorUserSeq,
  mine: postIt.mine,
  x: postIt.positionX,
  y: postIt.positionY,
  color: postIt.colorCode.toLowerCase(),
  tilt: postIt.rotation,
  text: postIt.content,
  style: postIt.displayStyle.toLowerCase(),
  size: postIt.textSize.toLowerCase(),
  width: postIt.width,
  height: postIt.height,
});

const DEFAULT_NOTE = { width: 220, height: 140 };

const whole = (value: number) => Math.round(value);

export const contentBody = (note: NoteContent) => ({
  content: note.text,
  colorCode: note.color.toUpperCase(),
  displayStyle: (note.style ?? 'note').toUpperCase(),
  textSize: (note.size ?? 'm').toUpperCase(),
  width: whole(note.width ?? DEFAULT_NOTE.width),
  height: whole(note.height ?? DEFAULT_NOTE.height),
});

export const layoutBody = (note: NoteLayout) => ({
  positionX: Math.max(0, whole(note.x)),
  positionY: Math.max(0, whole(note.y)),
  rotation: ((((whole(note.tilt) + 180) % 360) + 360) % 360) - 180,
});

export const paperBody = ({ title, desc, background }: PaperFields) => ({
  title: title.trim(),
  description: desc.trim() || null,
  backgroundColor: background.paint.toUpperCase(),
  backgroundPattern: background.pattern.toUpperCase(),
});
