import { Icon } from '../icon';

type ExpandIconProps = { className?: string };

export function ExpandIcon({ className }: ExpandIconProps) {
  return (
    <Icon className={className}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </Icon>
  );
}
