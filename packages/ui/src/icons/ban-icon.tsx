import { Icon } from '../icon';

type BanIconProps = { className?: string };

export function BanIcon({ className }: BanIconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </Icon>
  );
}
