import { ui } from '@thanksletter/ui';

type ProfileTriggerProps = {
  name: string;
  open: boolean;
  onToggle: () => void;
};

export function ProfileTrigger({ name, open, onToggle }: ProfileTriggerProps) {
  return (
    <button
      className={ui.siteNavAvatar}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={`${name} 님 메뉴`}
      onClick={onToggle}
    >
      <span>{name.slice(0, 1)}</span>
    </button>
  );
}
