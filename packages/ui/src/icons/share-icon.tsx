import { Icon } from '../icon';

type ShareIconProps = { className?: string };

export function ShareIcon({ className }: ShareIconProps) {
  return (
    <Icon className={className}>
      <path d="M12 15V4" />
      <path d="m8 8 4-4 4 4" />
      <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
    </Icon>
  );
}
