import { Icon } from '../icon';

type CloseSmallIconProps = { className?: string };

export function CloseSmallIcon({ className }: CloseSmallIconProps) {
  return (
    <Icon className={className}>
      <path d="M7 7l10 10M17 7 7 17" />
    </Icon>
  );
}
