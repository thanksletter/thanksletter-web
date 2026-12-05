import { Icon } from '../icon';

type PlusIconProps = { className?: string };

export function PlusIcon({ className }: PlusIconProps) {
  return (
    <Icon className={className}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}
