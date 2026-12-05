import { Icon } from '../icon';

type MoreIconProps = { className?: string };

export function MoreIcon({ className }: MoreIconProps) {
  return (
    <Icon className={className}>
      <circle cx="5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="19" cy="12" r="1.4" />
    </Icon>
  );
}
