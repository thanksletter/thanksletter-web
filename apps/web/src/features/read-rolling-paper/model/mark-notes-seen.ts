import { markSeen } from '@/entities/rolling-paper';

export const markNotesSeen = (noteIds: string[]) => markSeen(noteIds);
