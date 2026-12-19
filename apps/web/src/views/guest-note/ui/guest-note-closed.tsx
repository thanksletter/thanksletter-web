import { LockIcon, StateView } from '@thanksletter/ui';

type GuestNoteClosedProps = { title: string };

export function GuestNoteClosed({ title }: GuestNoteClosedProps) {
  return <StateView mark={<LockIcon />} title={title} />;
}
