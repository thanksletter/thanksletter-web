import { MailIcon, StateView, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { StartWritingButton } from '@/features/start-writing';

import styles from '../letterbox.module.scss';

type SentEmptyProps = { hidden: boolean };

export function SentEmpty({ hidden }: SentEmptyProps) {
  return (
    <StateView
      className={styles.inboxEmpty}
      hidden={hidden}
      mark={<MailIcon />}
      title="보낸 편지가 없어요"
      body="고마운 마음을 편지로 전해 보세요."
      actions={
        <StartWritingButton className={cx(ui.btn, ui.medium, ui.primary)}>
          편지 쓰기
        </StartWritingButton>
      }
    />
  );
}
