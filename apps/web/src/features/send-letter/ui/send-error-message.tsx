import { ui } from '@thanksletter/ui';

type SendErrorMessageProps = { hidden: boolean };

export function SendErrorMessage({ hidden }: SendErrorMessageProps) {
  return (
    <p className={ui.fieldError} role="alert" hidden={hidden}>
      저장 공간이 부족해 보내지 못했어요. 사진을 줄이거나 잠시 뒤 다시 보내 주세요.
    </p>
  );
}
