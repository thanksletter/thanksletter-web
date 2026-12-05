import { Icon } from '../icon';

type ClearIconProps = { className?: string };

export function ClearIcon({ className }: ClearIconProps) {
  return (
    <Icon className={className}>
      <path d="m8.5 8.5 7 7M15.5 8.5l-7 7" />
    </Icon>
  );
}
