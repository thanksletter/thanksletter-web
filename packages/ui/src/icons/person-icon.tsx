import { Icon } from '../icon';

type PersonIconProps = { className?: string };

export function PersonIcon({ className }: PersonIconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </Icon>
  );
}
