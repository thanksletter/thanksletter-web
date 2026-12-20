import { AvatarPhoto, ui } from '@thanksletter/ui';

type ProfileHeadProps = {
  name: string;
  photo: string | null;
};

export function ProfileHead({ name, photo }: ProfileHeadProps) {
  return (
    <p className={ui.siteProfileHead}>
      <span className={ui.siteProfileAvatar}>
        {name.slice(0, 1)}
        <AvatarPhoto url={photo} />
      </span>
      <span className={ui.siteProfileName}>{name} 님</span>
    </p>
  );
}
