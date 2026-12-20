import { ui } from '@thanksletter/ui';

import { routes } from '@/shared/config/routes';

import { ProfileLink } from './profile-link';
import { ProfileWriteButton } from './profile-write-button';

type ProfileAppLinksProps = {
  onSelect: () => void;
};

export function ProfileAppLinks({ onSelect }: ProfileAppLinksProps) {
  return (
    <>
      <div className={ui.siteProfileShortcuts}>
        <ProfileLink href={routes.letterbox} onSelect={onSelect}>
          편지함
        </ProfileLink>
        <ProfileWriteButton onSelect={onSelect} />
        <ProfileLink href={routes.drafts} onSelect={onSelect}>
          임시 저장
        </ProfileLink>
      </div>
      <div className={ui.siteProfileGroup}>
        <ProfileLink href={routes.rolling} onSelect={onSelect}>
          롤링 페이퍼
        </ProfileLink>
      </div>
      <ProfileLink href={routes.friends} onSelect={onSelect}>
        친구
      </ProfileLink>
      <ProfileLink href={routes.account} onSelect={onSelect}>
        내 정보
      </ProfileLink>
    </>
  );
}
