import { Button, PeopleIcon, StateView } from '@thanksletter/ui';

import styles from '../friends-page.module.scss';

type FriendsEmptyProps = { onAdd: () => void };

export function FriendsEmpty({ onAdd }: FriendsEmptyProps) {
  return (
    <StateView
      className={styles.peopleZero}
      mark={<PeopleIcon />}
      title="아직 친구가 없어요"
      body="초대 링크를 보내거나 ID로 친구를 찾아보세요."
      actions={
        <Button variant="primary" size="medium" onClick={onAdd}>
          친구 추가
        </Button>
      }
    />
  );
}
