import { Icon } from '../icon';

type PencilIconProps = { className?: string };

export function PencilIcon({ className }: PencilIconProps) {
  return (
    <Icon className={className}>
      <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
    </Icon>
  );
}
