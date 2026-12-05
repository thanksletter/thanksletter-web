import { StateView, TrashIcon, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

type TrashEmptyProps = { hidden: boolean };

export function TrashEmpty({ hidden }: TrashEmptyProps) {
  return (
    <StateView
      hidden={hidden}
      mark={<TrashIcon />}
      title="휴지통이 비어 있어요"
      body="삭제한 편지는 30일 동안 여기에 보관돼요."
      actions={
        <Link className={cx(ui.btn, ui.medium, ui.ghost)} href={routes.letterbox}>
          편지함으로 가기
        </Link>
      }
    />
  );
}
