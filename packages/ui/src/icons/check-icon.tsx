import { Icon } from '../icon';

type CheckIconProps = { className?: string };

export function CheckIcon({ className }: CheckIconProps) {
  return (
    <Icon className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  );
}
