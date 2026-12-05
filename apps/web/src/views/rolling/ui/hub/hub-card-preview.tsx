import { classNames as cx } from '@thanksletter/utils';

import type { PaperBg } from '@/entities/rolling-paper';

import styles from '../rolling.module.scss';
import { HubCardDot } from './hub-card-dot';

type HubCardPreviewProps = { background: PaperBg; dots: { id: string; color: string }[] };

export function HubCardPreview({ background, dots }: HubCardPreviewProps) {
  return (
    <span
      className={cx(styles.paperCardPreview, styles.paperBg)}
      data-background={background.paint}
      data-pattern={background.pattern}
    >
      {dots.map((dot) => (
        <HubCardDot key={dot.id} color={dot.color} />
      ))}
    </span>
  );
}
