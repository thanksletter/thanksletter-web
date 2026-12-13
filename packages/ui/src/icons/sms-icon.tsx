import { Icon } from '../icon';

type SmsIconProps = { className?: string };

export function SmsIcon({ className }: SmsIconProps) {
  return (
    <Icon className={className}>
      <path d="M12 3.5C6.8 3.5 2.6 7 2.6 11.3c0 2.4 1.3 4.6 3.4 6-.2 1.2-.8 2.4-1.8 3.3 1.8 0 3.5-.6 4.8-1.6 1 .3 2 .4 3 .4 5.2 0 9.4-3.5 9.4-8.1S17.2 3.5 12 3.5z" />
    </Icon>
  );
}
