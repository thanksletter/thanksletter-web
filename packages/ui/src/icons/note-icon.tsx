import { Icon } from '../icon';

type NoteIconProps = { className?: string };

export function NoteIcon({ className }: NoteIconProps) {
  return (
    <Icon className={className}>
      <path d="M5 4h14v11l-5 5H5z" />
      <path d="M14 20v-5h5" />
    </Icon>
  );
}
