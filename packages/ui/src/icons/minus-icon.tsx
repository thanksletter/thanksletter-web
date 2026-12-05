import { Icon } from '../icon';

type MinusIconProps = { className?: string };

export function MinusIcon({ className }: MinusIconProps) {
  return (
    <Icon className={className}>
      <path d="M5 12h14" />
    </Icon>
  );
}
