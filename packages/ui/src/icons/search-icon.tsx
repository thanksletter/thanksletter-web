import { Icon } from '../icon';

type SearchIconProps = { className?: string };

export function SearchIcon({ className }: SearchIconProps) {
  return (
    <Icon className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Icon>
  );
}
