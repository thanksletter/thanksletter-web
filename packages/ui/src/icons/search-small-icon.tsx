import { Icon } from '../icon';

type SearchSmallIconProps = { className?: string };

export function SearchSmallIcon({ className }: SearchSmallIconProps) {
  return (
    <Icon className={className}>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.5-4.5" />
    </Icon>
  );
}
