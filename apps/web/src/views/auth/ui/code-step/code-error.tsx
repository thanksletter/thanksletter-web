import { ui } from '@thanksletter/ui';

type CodeErrorProps = { message: string };

export function CodeError({ message }: CodeErrorProps) {
  return (
    <p className={ui.fieldError} role="alert" hidden={!message}>
      {message}
    </p>
  );
}
