import { type Payload, readData, readErrorStatus } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { pageParams, readAllPages } from '@/shared/api/read-all-pages';

import {
  contentBody,
  layoutBody,
  type NoteContent,
  type NoteLayout,
  paperBody,
  type PaperDetailResponse,
  type PaperFields,
  type PaperInviteResponse,
  type PaperMemberResponse,
  type PaperSummaryResponse,
  type SharedOwnerFriendResponse,
  type ShareLinkResponse,
  type SharePreviewResponse,
} from '../model/server-paper';

const PAPERS = '/api/rolling-papers';
const POST_ITS = `${PAPERS}/post-its`;
const INVITATIONS = `${PAPERS}/invitations`;
const LIST_LIMIT = 50;
const NOT_FOUND = 404;
const PERSONAL_TITLE = '내 롤링 페이퍼';

export type NewGroupPaper = PaperFields & { password: string };

export type NewPostIt = NoteContent & NoteLayout;

export type ReportReason = 'ABUSE' | 'SEXUAL' | 'SPAM' | 'PRIVACY' | 'ETC';

const readJson = async <T>(request: ReturnType<typeof http.get>) =>
  readData(await request.json<Payload<T>>());

export const fetchPaperList = () =>
  readAllPages(
    (index) =>
      readJson<PaperSummaryResponse[]>(
        http.get(PAPERS, { searchParams: pageParams(LIST_LIMIT, index) }),
      ),
    (paper) => paper.rollingPaperSeq,
    LIST_LIMIT,
  );

export const fetchPaper = (paperId: string) =>
  readJson<PaperDetailResponse>(http.get(`${PAPERS}/${paperId}`));

export const fetchPaperMembers = (paperId: string) =>
  readJson<PaperMemberResponse[]>(http.get(`${PAPERS}/${paperId}/members`));

export const fetchSharedPaper = (shareToken: string) =>
  readJson<PaperDetailResponse>(http.get(`${PAPERS}/shared/${shareToken}`));

export const fetchSharePreview = (shareToken: string) =>
  readJson<SharePreviewResponse>(http.get(`${PAPERS}/shared/${shareToken}/preview`));

export async function fetchFriendShareToken(friendUserSeq: string) {
  const paper = await readJson<{ shareToken: string }>(
    http.get(`${PAPERS}/friends/${friendUserSeq}`),
  );
  return paper.shareToken;
}

export async function joinSharedPaper(shareToken: string, password: string | null) {
  const joined = await readJson<{ rollingPaperId: string }>(
    http.post(`${PAPERS}/shared/${shareToken}/join`, { json: { password } }),
  );
  return joined.rollingPaperId;
}

export const befriendSharedPaperOwner = (shareToken: string) =>
  readJson<SharedOwnerFriendResponse>(http.post(`${PAPERS}/shared/${shareToken}/friend`));

export async function createGroupPaper({ password, ...fields }: NewGroupPaper) {
  const created = await readJson<{ rollingPaperId: string }>(
    http.post(PAPERS, {
      json: { paperType: 'GROUP', ...paperBody(fields), password: password || null },
    }),
  );
  return created.rollingPaperId;
}

export async function createPersonalPaper(background: PaperFields['background']) {
  const created = await readJson<{ rollingPaperId: string }>(
    http.post(PAPERS, {
      json: {
        paperType: 'PERSONAL',
        ...paperBody({ title: PERSONAL_TITLE, desc: '', background }),
        password: null,
      },
    }),
  );
  return created.rollingPaperId;
}

export async function updatePaper(paperId: string, fields: PaperFields) {
  await http.put(`${PAPERS}/${paperId}`, { json: paperBody(fields) });
}

export async function deletePaper(paperId: string) {
  await http.delete(`${PAPERS}/${paperId}`);
}

export async function restorePaper(paperId: string) {
  await http.post(`${PAPERS}/${paperId}/restore`);
}

export async function inviteMember(paperId: string, userSeq: string) {
  await http.post(`${PAPERS}/${paperId}/invitations`, {
    json: { inviteeUserSeq: Number(userSeq) },
  });
}

export async function cancelInvitation(paperId: string, userSeq: string) {
  await http.delete(`${PAPERS}/${paperId}/invitations/${userSeq}`);
}

export const fetchReceivedInvites = () =>
  readJson<PaperInviteResponse[]>(
    http.get(`${INVITATIONS}/received`, { searchParams: { limit: LIST_LIMIT } }),
  );

export async function answerInvite(invitationSeq: number, accept: boolean) {
  if (accept) await http.post(`${INVITATIONS}/${invitationSeq}/accept`);
  else await http.post(`${INVITATIONS}/${invitationSeq}/decline`, { keepalive: true });
}

export async function removeMember(paperId: string, userSeq: string) {
  await http.delete(`${PAPERS}/${paperId}/members/${userSeq}`);
}

export async function leavePaper(paperId: string) {
  await http.post(`${PAPERS}/${paperId}/leave`);
}

export const issueShareLink = (paperId: string) =>
  readJson<ShareLinkResponse>(http.post(`${PAPERS}/${paperId}/share-link`));

export async function reissueShareToken(paperId: string) {
  const link = await readJson<ShareLinkResponse>(http.post(`${PAPERS}/${paperId}/share-token`));
  return link.shareToken;
}

export async function updateLinkStatus(paperId: string, open: boolean) {
  await http.put(`${PAPERS}/${paperId}/link-status`, {
    json: { linkStatus: open ? 'OPEN' : 'CLOSED' },
  });
}

export async function fetchLinkOpen(shareToken: string) {
  try {
    await http.get(`${PAPERS}/share/${shareToken}/preview`);
    return true;
  } catch (error) {
    if (readErrorStatus(error) === NOT_FOUND) return false;
    throw error;
  }
}

const postItBody = (note: NewPostIt) => ({
  anonymous: false,
  authorName: null,
  ...contentBody(note),
  ...layoutBody(note),
});

export async function createPostIt(
  target: { paperId?: string; shareToken?: string },
  note: NewPostIt,
) {
  const path = target.shareToken
    ? `${PAPERS}/shared/${target.shareToken}/post-its`
    : `${PAPERS}/${target.paperId}/post-its`;
  const created = await readJson<{ postItId: string }>(http.post(path, { json: postItBody(note) }));
  return created.postItId;
}

export async function updatePostIt(postItId: string, note: NoteContent) {
  await http.put(`${POST_ITS}/${postItId}`, { json: contentBody(note) });
}

export async function movePostIt(postItId: string, note: NoteLayout) {
  await http.put(`${POST_ITS}/${postItId}/layout`, { json: layoutBody(note) });
}

export async function deletePostIt(postItId: string) {
  await http.delete(`${POST_ITS}/${postItId}`);
}

export async function restorePostIt(postItId: string) {
  await http.post(`${POST_ITS}/${postItId}/restore`);
}

export async function reportPostIt(postItId: string, reasonCode: ReportReason) {
  await http.post(`${POST_ITS}/${postItId}/reports`, { json: { reasonCode, detail: null } });
}
