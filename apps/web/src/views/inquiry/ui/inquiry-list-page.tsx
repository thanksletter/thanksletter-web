'use client';

import { buttonClass } from '@thanksletter/ui';
import Link from 'next/link';

import { useSignInGuard } from '@/features/login';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import styles from './inquiry.module.scss';
import { InquiryListContent } from './inquiry-list-content';

export function InquiryListPage() {
  const signedIn = useSignInGuard();
  return (
    <AppShell
      mainClassName={styles.inquiryMain}
      topbar={<Topbar title="문의하기" back={routes.account} />}
    >
      {signedIn && (
        <section className={styles.inquiryList}>
          <div className={styles.inquiryListHead}>
            <p className={styles.inquiryLead}>남긴 문의와 답변은 나만 볼 수 있어요.</p>
            <Link className={buttonClass({ size: 'medium' })} href={routes.inquiryWrite}>
              새 문의하기
            </Link>
          </div>
          <InquiryListContent />
        </section>
      )}
    </AppShell>
  );
}
