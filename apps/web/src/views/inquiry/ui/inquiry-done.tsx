import { buttonClass, SendIcon, StateView } from '@thanksletter/ui';
import Link from 'next/link';

import { routes } from '@/shared/config/routes';

export function InquiryDone() {
  return (
    <StateView
      mark={<SendIcon />}
      title="문의를 보냈어요"
      body="답변이 등록되면 내 정보 > 문의하기에서 확인할 수 있어요."
      actions={
        <Link className={buttonClass({ block: true })} href={routes.inquiry}>
          내 문의 보기
        </Link>
      }
    />
  );
}
