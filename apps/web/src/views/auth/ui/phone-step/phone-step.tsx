import type { usePhoneEntry } from '../../model/use-phone-entry';
import { AuthView } from '../auth-view/auth-view';
import { StepButton } from '../auth-view/step-button';
import { StepHeading } from '../auth-view/step-heading';
import { PhoneField } from './phone-field';
import { SkipLink } from './skip-link';
import { TakenLinks } from './taken-links';

type PhoneStepProps = {
  reason: string;
  phone: ReturnType<typeof usePhoneEntry>;
  showSkip: boolean;
  onRequest: () => void;
  onSkip: () => void;
  onHelp: () => void;
};

export function PhoneStep({ reason, phone, showSkip, onRequest, onSkip, onHelp }: PhoneStepProps) {
  return (
    <AuthView
      view="phone"
      actions={
        <>
          <StepButton disabled={!phone.canRequest} hidden={phone.taken} onClick={onRequest}>
            인증번호 받기
          </StepButton>
          <SkipLink hidden={!showSkip} onSkip={onSkip} />
          <StepButton hidden={!phone.taken} onClick={phone.retry}>
            다른 번호 입력하기
          </StepButton>
          <TakenLinks hidden={!phone.taken} onHelp={onHelp} />
        </>
      }
    >
      <StepHeading title="휴대폰 번호를 입력해 주세요" sub={reason} />
      <PhoneField
        inputRef={phone.phoneRef}
        value={phone.phone}
        taken={phone.taken}
        onChange={phone.change}
        onClear={phone.clear}
      />
    </AuthView>
  );
}
