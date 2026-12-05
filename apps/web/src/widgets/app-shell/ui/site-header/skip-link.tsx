import { ui } from '@thanksletter/ui';

export function SkipLink() {
  return (
    <a className={ui.skipLink} href="#main">
      본문으로 건너뛰기
    </a>
  );
}
