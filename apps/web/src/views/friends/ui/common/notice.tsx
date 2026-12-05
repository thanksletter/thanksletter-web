import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

type NoticeProps = { text: string; className: string };

export function Notice({ text, className }: NoticeProps) {
  return (
    <p className={cx(ui.alert, ui.info, className)} role="status" hidden={!text}>
      {text}
    </p>
  );
}
