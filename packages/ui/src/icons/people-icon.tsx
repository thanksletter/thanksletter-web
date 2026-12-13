import { Icon } from '../icon';

type PeopleIconProps = { className?: string };

export function PeopleIcon({ className }: PeopleIconProps) {
  return (
    <Icon className={className}>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 20c0-3.3 3.1-6 7-6s7 2.7 7 6" />
      <path d="M16 4.5a4 4 0 0 1 0 7M18.5 14.5c2 .8 3.5 2.8 3.5 5.5" />
    </Icon>
  );
}
