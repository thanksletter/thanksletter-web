import { Icon } from '../icon';

type MailIconProps = { className?: string };

export function MailIcon({ className }: MailIconProps) {
  return (
    <Icon className={className}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7.5 12 13l8-5.5" />
    </Icon>
  );
}
