'use client';

import { useSignInGuard } from '@/features/login';
import { routes } from '@/shared/config/routes';
import { AppShell, Topbar } from '@/widgets/app-shell';

import { useInquiryForm } from '../model/use-inquiry-form';
import styles from './inquiry.module.scss';
import { InquiryDone } from './inquiry-done';
import { InquiryForm } from './inquiry-form';

export function InquiryWritePage() {
  const signedIn = useSignInGuard();
  const form = useInquiryForm();
  return (
    <AppShell
      mainClassName={styles.inquiryMain}
      topbar={<Topbar title="문의 작성" back={routes.inquiry} />}
    >
      {signedIn && (form.done ? <InquiryDone /> : <InquiryForm form={form} />)}
    </AppShell>
  );
}
