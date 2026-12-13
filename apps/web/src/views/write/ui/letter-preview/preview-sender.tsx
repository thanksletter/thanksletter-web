import { Avatar } from '@thanksletter/ui';

import styles from '../write-page.module.scss';

type PreviewSenderProps = { name: string };

export function PreviewSender({ name }: PreviewSenderProps) {
  return (
    <p className={styles.previewFrom}>
      <Avatar small tone={4}>
        {name.slice(0, 1)}
      </Avatar>
      <span>{`${name} 님이 보낸 편지`}</span>
    </p>
  );
}
