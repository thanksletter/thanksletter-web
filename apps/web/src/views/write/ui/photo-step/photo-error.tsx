import { ui } from '@thanksletter/ui';

type PhotoErrorProps = { message: string };

export function PhotoError({ message }: PhotoErrorProps) {
  return (
    <p className={ui.fieldError} hidden={!message}>
      {message}
    </p>
  );
}
