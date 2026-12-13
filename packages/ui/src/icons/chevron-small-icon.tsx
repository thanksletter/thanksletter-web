import { Icon } from '../icon';

type ChevronSmallIconProps = { className?: string };

export function ChevronSmallIcon({ className }: ChevronSmallIconProps) {
  return (
    <Icon className={className}>
      <path d="m9 6 6 6-6 6" />
    </Icon>
  );
}
