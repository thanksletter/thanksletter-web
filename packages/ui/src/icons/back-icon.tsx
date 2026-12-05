import { Icon } from '../icon';

type BackIconProps = { className?: string };

export function BackIcon({ className }: BackIconProps) {
  return (
    <Icon className={className}>
      <path d="M15 5l-7 7 7 7" />
    </Icon>
  );
}
