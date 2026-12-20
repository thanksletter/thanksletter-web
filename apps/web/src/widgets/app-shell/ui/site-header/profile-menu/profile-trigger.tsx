import { AvatarPhoto, ui } from '@thanksletter/ui';

type ProfileTriggerProps = {
  name: string;
  photo: string | null;
  open: boolean;
  onToggle: () => void;
};

export function ProfileTrigger({ name, photo, open, onToggle }: ProfileTriggerProps) {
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
      <AvatarPhoto url={photo} />
    </button>
  );
}
