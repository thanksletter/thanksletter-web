import { changePaper, type PaperBg, storedPaper, updatePaper } from '@/entities/rolling-paper';

type PaperChange = { owner: string; rename: string | null; background: PaperBg; desc: string };

export async function editRollingPaper({ owner, rename, background, desc }: PaperChange) {
  const paper = storedPaper(owner);
  if (!paper) return null;
  const change = { name: rename ?? paper.name, desc: desc.trim(), background };
  await updatePaper(paper.paperId, { title: change.name, desc: change.desc, background });
  changePaper(owner, change);
  return '롤링 페이퍼 설정을 변경했어요.';
}
