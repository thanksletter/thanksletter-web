import { ui } from '@thanksletter/ui';

type SendErrorMessageProps = { message: string };

export function SendErrorMessage({ message }: SendErrorMessageProps) {
  return (
    <p className={ui.fieldError} role="alert" hidden={message === ''}>
      {message}
    </p>
  );
}
