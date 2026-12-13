'use client';

import { ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import { classNames as cx } from '@thanksletter/utils';

import styles from '../auth.module.scss';
import { HelpItem } from './help-item';

type AccountHelpDialogProps = { open: boolean; onClose: () => void };

const ITEMS = [
  {
    title: '그 카카오 계정으로 로그인할 수 있다면',
    body: '그 계정으로 로그인해 내 정보에서 번호 연결을 해제한 뒤, 이 계정에서 다시 인증해 주세요.',
  },
  {
    title: '카카오 계정으로 로그인할 수 없다면',
    body: '고객센터로 번호 연결 해제를 요청해 주세요. 본인 확인 후 연결을 해제해 드려요.',
  },
];

export function AccountHelpDialog({ open, onClose }: AccountHelpDialogProps) {
  return (
    <Layer
      open={open}
      onClose={onClose}
      data-name="account-help"
      aria-labelledby="account-help-title"
    >
      <Sheet center>
        <h2 className={ui.sheetTitle} id="account-help-title">
          계정에 접근할 수 없나요?
        </h2>
        <p className={ui.sheetBody}>
          이 번호는 이미 다른 카카오 계정에 연결되어 있어요. 상황에 맞게 연결을 해제할 수 있어요.
        </p>
        <ul className={styles.authHelp}>
          {ITEMS.map((item) => (
            <HelpItem key={item.title} title={item.title} body={item.body} />
          ))}
        </ul>
        <div className={ui.dock}>
          <button className={cx(ui.btn, ui.block, ui.primary)} type="button" onClick={onClose}>
            확인
          </button>
        </div>
      </Sheet>
    </Layer>
  );
}
