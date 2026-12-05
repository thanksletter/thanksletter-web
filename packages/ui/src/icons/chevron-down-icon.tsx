import { Icon } from '../icon';

type ChevronDownIconProps = { className?: string };

export function ChevronDownIcon({ className }: ChevronDownIconProps) {
  return (
    <Icon className={className}>
      <path d="M6 9l6 6 6-6" />
    </Icon>
  );
}
