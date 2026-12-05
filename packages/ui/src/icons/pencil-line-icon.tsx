import { Icon } from '../icon';

type PencilLineIconProps = { className?: string };

export function PencilLineIcon({ className }: PencilLineIconProps) {
  return (
    <Icon className={className}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </Icon>
  );
}
