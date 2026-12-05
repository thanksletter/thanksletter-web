import { Icon } from '../icon';

type AddFriendIconProps = { className?: string };

export function AddFriendIcon({ className }: AddFriendIconProps) {
  return (
    <Icon className={className}>
      <circle cx="10" cy="8" r="4" />
      <path d="M3 21c0-4 3.1-6.5 7-6.5s7 2.5 7 6.5" />
      <path d="M19 8v6M16 11h6" />
    </Icon>
  );
}
