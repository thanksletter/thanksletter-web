import { ui } from '@thanksletter/ui';

type ProfileHeadProps = {
  name: string;
};

export function ProfileHead({ name }: ProfileHeadProps) {
  return (
    <p className={ui.siteProfileHead}>
      <span className={ui.siteProfileAvatar}>{name.slice(0, 1)}</span>
      <span className={ui.siteProfileName}>{name} 님</span>
    </p>
  );
}
