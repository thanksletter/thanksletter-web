import { ui } from '@thanksletter/ui';

import { clock } from '../../model/verify-config';

type CodeMetaProps = {
  remaining: number;
  warn: boolean;
  resendDisabled: boolean;
  onResend: () => void;
};

export function CodeMeta({ remaining, warn, resendDisabled, onResend }: CodeMetaProps) {
  return (
    <div className={ui.codeMeta}>
      <span>
        남은 시간{' '}
        <b className={ui.codeMetaTime} data-state={warn ? 'warn' : undefined}>
          {clock(remaining)}
        </b>
      </span>
      <button className={ui.link} type="button" disabled={resendDisabled} onClick={onResend}>
        다시 받기
      </button>
    </div>
  );
}
