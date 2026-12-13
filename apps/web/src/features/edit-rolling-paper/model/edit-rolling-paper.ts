import { type PaperBg, type StoredPaper, updatePaper } from '@/entities/rolling-paper';

export type PaperChange = {
  paper: StoredPaper;
  rename: string | null;
  background: PaperBg;
  desc: string;
};

export const changedFields = ({ paper, rename, background, desc }: PaperChange) => ({
  name: rename ?? paper.name,
  desc: desc.trim(),
  background,
});

export async function editRollingPaper(change: PaperChange) {
  const { name, desc, background } = changedFields(change);
  await updatePaper(change.paper.paperId, { title: name, desc, background });
  return '롤링 페이퍼 설정을 변경했어요.';
}
