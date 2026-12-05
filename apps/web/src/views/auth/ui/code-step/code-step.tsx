import type { useCodeEntry } from '../../model/use-code-entry';
import { AuthView } from '../auth-view/auth-view';
import { StepButton } from '../auth-view/step-button';
import { StepHeading } from '../auth-view/step-heading';
import { CodeError } from './code-error';
import { CodeInput } from './code-input';
import { CodeMeta } from './code-meta';

type CodeStepProps = { sentTo: string; code: ReturnType<typeof useCodeEntry> };

export function CodeStep({ sentTo, code }: CodeStepProps) {
  return (
    <AuthView
      view="code"
      actions={
        <StepButton disabled={!code.canConfirm} onClick={code.confirm}>
          확인
        </StepButton>
      }
    >
      <StepHeading
        title={
          <>
            인증번호를
            <br />
            입력해 주세요
          </>
        }
        sub={
          <>
            <span>{sentTo}</span>로 보냈어요.
          </>
        }
      />
      <CodeInput
        boxRef={code.codeBoxRef}
        inputRef={code.codeRef}
        value={code.code}
        disabled={code.disabled}
        onChange={code.change}
      />
      <CodeMeta
        remaining={code.remaining}
        warn={code.warn}
        resendDisabled={code.resendDisabled}
        onResend={code.resend}
      />
      <CodeError message={code.error} />
    </AuthView>
  );
}
