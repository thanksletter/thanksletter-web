'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { Button, PencilIcon, StateView } from '@thanksletter/ui';
import { useState } from 'react';

import { readUserId } from '@/entities/user';

import { inquiryPages } from '../api/inquiry-api';
import styles from './inquiry.module.scss';
import { InquiryRow } from './inquiry-row';

export function InquiryListContent() {
  const [openSeq, setOpenSeq] = useState<number | null>(null);
  const query = useInfiniteQuery(inquiryPages(readUserId()));
  const inquiries = query.data?.pages.flat() ?? [];

  if (query.isPending) return <p className={styles.inquiryWaiting}>문의를 불러오고 있어요.</p>;
  if (query.isError)
    return (
      <p className={styles.inquiryWaiting}>문의를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
    );
  if (inquiries.length === 0)
    return (
      <StateView
        compact
        mark={<PencilIcon />}
        title="아직 남긴 문의가 없어요"
        body="궁금한 점이나 불편했던 점을 알려 주세요."
      />
    );
  return (
    <>
      <ul className={styles.inquiryItems}>
        {inquiries.map((inquiry) => (
          <InquiryRow
            key={inquiry.inquirySeq}
            inquiry={inquiry}
            open={openSeq === inquiry.inquirySeq}
            onToggle={() =>
              setOpenSeq((prev) => (prev === inquiry.inquirySeq ? null : inquiry.inquirySeq))
            }
          />
        ))}
      </ul>
      {query.hasNextPage && (
        <Button
          variant="ghost"
          size="medium"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          더 보기
        </Button>
      )}
    </>
  );
}
