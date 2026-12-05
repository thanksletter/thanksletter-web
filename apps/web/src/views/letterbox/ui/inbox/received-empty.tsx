import { MailIcon, StateView } from '@thanksletter/ui';

import styles from '../letterbox.module.scss';

type ReceivedEmptyProps = { hidden: boolean };

export function ReceivedEmpty({ hidden }: ReceivedEmptyProps) {
  return (
    <StateView
      className={styles.inboxEmpty}
      hidden={hidden}
      mark={<MailIcon />}
      title="받은 편지가 없어요"
      body="삭제한 편지는 휴지통에서 되돌릴 수 있어요."
    />
  );
}
