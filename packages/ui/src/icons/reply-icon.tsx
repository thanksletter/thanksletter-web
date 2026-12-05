import { Icon } from '../icon';

type ReplyIconProps = { className?: string };

export function ReplyIcon({ className }: ReplyIconProps) {
  return (
    <Icon className={className}>
      <path d="M9 7 4 12l5 5" />
      <path d="M4 12h10a6 6 0 0 1 6 6v1" />
    </Icon>
  );
}
