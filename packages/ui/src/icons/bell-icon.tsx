import { Icon } from '../icon';

type BellIconProps = { className?: string; muted?: boolean };

export function BellIcon({ className, muted = false }: BellIconProps) {
  return (
    <Icon className={className}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
      {muted && <path d="M3 3l18 18" />}
    </Icon>
  );
}
