import { Icon } from '../icon';

type SendIconProps = { className?: string };

export function SendIcon({ className }: SendIconProps) {
  return (
    <Icon className={className}>
      <path d="M21 3 10 14" />
      <path d="m21 3-7 18-4-7-7-4z" />
    </Icon>
  );
}
