import {
  createPaper,
  type PaperBg,
  savePaperBg,
  savePaperDesc,
  setMineHidden,
} from '@/entities/rolling-paper';

type NewGroupPaper = {
  name: string;
  memberIds: string[];
  background: PaperBg;
  password: string;
  desc: string;
};

export function createMyPaper(background: PaperBg, desc: string) {
  setMineHidden(false);
  savePaperBg('mine', background);
  savePaperDesc('mine', desc.trim());
  return '내 롤링 페이퍼를 만들었어요. 링크를 복사해 보내 보세요.';
}

export function createGroupPaper({ desc, ...paper }: NewGroupPaper) {
  const group = createPaper(paper);
  savePaperDesc(group.id, desc.trim());
  return {
    groupId: group.id,
    message: `${paper.name} 롤링 페이퍼를 만들었어요. 멤버들이 포스트잇을 붙일 수 있어요.`,
  };
}
