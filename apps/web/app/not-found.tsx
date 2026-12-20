import { buttonClass } from '@thanksletter/ui';
import { ErrorFallback } from '@thanksletter/ui/async-boundary';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

import styles from './fallback.module.scss';

export default function NotFound() {
  return (
    <main className={styles.main}>
      <ErrorFallback
        title="페이지를 찾을 수 없어요"
        description="주소가 맞는지 확인해 주세요."
        action={
          <Link className={buttonClass({ size: 'medium' })} href={routes.home}>
            홈으로 가기
          </Link>
        }
      />
    </main>
  );
}
