'use client';

import { useToast } from '@thanksletter/ui/toast';

import { readPaper, type RollingNote, savePaper, THIS_YEAR } from '@/entities/rolling-paper';

type DeleteInput = {
  owner: string;
  paper: RollingNote[];
  note: RollingNote;
  isCurrent: () => boolean;
  onDelete: (next: RollingNote[]) => void;
  onRestore: (next: RollingNote[]) => void;
};

export function useDeleteNote() {
  const toast = useToast();

  return ({ owner, paper, note, isCurrent, onDelete, onRestore }: DeleteInput) => {
    const index = paper.findIndex((item) => item.id === note.id);
    if (index < 0) return;
    const next = paper.filter((item) => item.id !== note.id);
    savePaper(owner, THIS_YEAR, next);
    onDelete(next);
    toast.show('포스트잇을 삭제했어요.', '되돌리기', () => {
      if (!isCurrent()) return;
      const current = readPaper(owner, THIS_YEAR);
      current.splice(Math.min(index, current.length), 0, note);
      savePaper(owner, THIS_YEAR, current);
      onRestore(current);
      toast.show('포스트잇을 되돌렸어요.');
    });
  };
}
