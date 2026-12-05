import { type PaperBg, savePaperBg, savePaperDesc, updateGroup } from '@/entities/rolling-paper';

type PaperChange = { owner: string; rename: string | null; background: PaperBg; desc: string };

export function editRollingPaper({ owner, rename, background, desc }: PaperChange) {
  if (rename) updateGroup(owner, { name: rename });
  savePaperBg(owner, background);
  savePaperDesc(owner, desc.trim());
  return '롤링 페이퍼 설정을 변경했어요.';
}
