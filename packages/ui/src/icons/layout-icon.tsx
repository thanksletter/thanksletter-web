import { Icon } from '../icon';

type LayoutIconProps = { className?: string };

export function LayoutIcon({ className }: LayoutIconProps) {
  return (
    <Icon className={className}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M4 10h16M10 4v16" />
    </Icon>
  );
}
