'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { notificationDate } from '@/entities/notification';
import { readUserId } from '@/entities/user';
import { PhotoViewer } from '@/shared/ui/photo-viewer';

import { inquiryDetailQuery } from '../api/inquiry-api';
import styles from './inquiry.module.scss';

type InquiryRowDetailProps = { inquirySeq: number; panelId: string };

export function InquiryRowDetail({ inquirySeq, panelId }: InquiryRowDetailProps) {
  const { data, isError } = useQuery(inquiryDetailQuery(readUserId(), inquirySeq));
  const [viewing, setViewing] = useState<number | null>(null);
  return (
    <div className={styles.inquiryItemBody} id={panelId}>
      {!data && (
        <p className={styles.inquiryWaiting}>
          {isError ? '문의를 불러오지 못했어요.' : '문의를 불러오고 있어요.'}
        </p>
      )}
      {data && (
        <>
          <p className={styles.inquiryItemContent}>{data.content}</p>
          {data.photos.length > 0 && (
            <div className={styles.inquiryPhotos}>
              {data.photos.map((photo, index) => (
                <button
                  key={photo.fileId}
                  type="button"
                  className={styles.inquiryPhotoButton}
                  aria-label={`첨부한 사진 ${index + 1} 크게 보기`}
                  onClick={() => setViewing(index)}
                >
                  <img className={styles.inquiryPhotoImage} src={photo.url} alt="첨부한 사진" />
                </button>
              ))}
              <PhotoViewer
                photos={data.photos.map((photo) => photo.url)}
                index={viewing}
                onMove={setViewing}
                onClose={() => setViewing(null)}
              />
            </div>
          )}
          {data.answer ? (
            <div className={styles.inquiryAnswer}>
              <p className={styles.inquiryAnswerHead}>
                Thanks Letter 답변
                <span className={styles.inquiryAnswerDate}>
                  {notificationDate(data.answer.answeredAt)}
                </span>
              </p>
              <p className={styles.inquiryAnswerText}>{data.answer.content}</p>
            </div>
          ) : (
            <p className={styles.inquiryWaiting}>답변을 준비하고 있어요. 조금만 기다려 주세요.</p>
          )}
        </>
      )}
    </div>
  );
}
