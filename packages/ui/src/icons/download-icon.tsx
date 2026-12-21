import { Icon } from '../icon';

type DownloadIconProps = { className?: string };

export function DownloadIcon({ className }: DownloadIconProps) {
  return (
    <Icon className={className}>
      <path d="M12 4v11M7 10l5 5 5-5M5 19h14" />
    </Icon>
  );
}
