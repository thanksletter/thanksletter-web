import {
  createGroupPaper as requestGroupPaper,
  createPersonalPaper as requestPersonalPaper,
  inviteMember,
  type PaperBg,
} from '@/entities/rolling-paper';

type NewGroupPaper = {
  name: string;
  background: PaperBg;
  password: string;
  desc: string;
  invitees: string[];
};

const createdMessage = (name: string, failed: number) =>
  failed === 0
    ? `${name} 롤링 페이퍼를 만들었어요. 멤버들이 포스트잇을 붙일 수 있어요.`
    : `${name} 롤링 페이퍼를 만들었어요. 친구 ${failed}명에게는 초대를 보내지 못했어요.`;

export async function createGroupPaper({
  name,
  background,
  password,
  desc,
  invitees,
}: NewGroupPaper) {
  const groupId = await requestGroupPaper({ title: name, desc, background, password });
  const invited = await Promise.allSettled(invitees.map((id) => inviteMember(groupId, id)));
  const failed = invited.filter((result) => result.status === 'rejected').length;
  return { groupId, message: createdMessage(name, failed) };
}

export async function createPersonalPaper(background: PaperBg) {
  await requestPersonalPaper(background);
  return { message: '내 롤링 페이퍼를 만들었어요. 링크를 공유해 마음을 받아 보세요.' };
}
