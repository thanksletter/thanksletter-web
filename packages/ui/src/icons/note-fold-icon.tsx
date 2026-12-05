import { Icon } from '../icon';

type NoteFoldIconProps = { className?: string };

export function NoteFoldIcon({ className }: NoteFoldIconProps) {
  return (
    <Icon className={className}>
      <path d="M5 4h14v10l-6 6H5z" />
      <path d="M13 20v-6h6" />
    </Icon>
  );
}
