import { Icon } from '../icon';

type ChevronIconProps = { className?: string };

export function ChevronIcon({ className }: ChevronIconProps) {
  return (
    <Icon className={className}>
      <path d="M9 5l7 7-7 7" />
    </Icon>
  );
}
