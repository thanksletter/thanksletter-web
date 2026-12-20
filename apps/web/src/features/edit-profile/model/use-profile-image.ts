import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRef, useState } from 'react';

import {
  deleteProfileImage,
  myProfileQuery,
  updateProfileImage,
  uploadProfileImage,
} from '@/entities/user';
import { UPLOAD_ERROR } from '@/shared/api/put-photo';
import { shrinkImage } from '@/shared/lib/shrink-image';

const MAX_BYTES = 10 * 1024 * 1024;
const SIZE_ERROR = '10MB 이하의 사진 파일만 올릴 수 있어요.';
const READ_ERROR = '사진을 읽지 못했어요. 다른 사진을 선택해 주세요.';

const messageOf = (error: unknown) =>
  error instanceof Error && [READ_ERROR, UPLOAD_ERROR].includes(error.message)
    ? error.message
    : readErrorMessage(error);

export function useProfileImage() {
  const toast = useToast();
  const client = useQueryClient();
  const query = myProfileQuery();
  const { data: profile } = useQuery(query);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);

  const run = async (change: () => Promise<void>, done: () => void) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await change();
      await client.invalidateQueries({ queryKey: query.queryKey });
      done();
    } catch (error) {
      toast.show(messageOf(error));
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  // 다시 조회하지 못해도 바뀐 사진이 보이도록 먼저 반영한다.
  const show = (profileImageFileId: string | null, profileImageUrl: string | null) =>
    client.setQueryData(
      query.queryKey,
      (saved) => saved && { ...saved, profileImageFileId, profileImageUrl },
    );

  const change = (file: File) => {
    if (file.size > MAX_BYTES || !file.type.startsWith('image/')) {
      toast.show(SIZE_ERROR);
      return Promise.resolve();
    }
    return run(
      async () => {
        const photo = await shrinkImage(file).catch(() => {
          throw new Error(READ_ERROR);
        });
        const uploadedId = await uploadProfileImage(photo);
        await updateProfileImage(uploadedId);
        show(uploadedId, photo);
      },
      () => toast.show('프로필 사진을 변경했어요.'),
    );
  };

  const reset = () =>
    run(
      async () => {
        await deleteProfileImage();
        show(null, null);
      },
      () => toast.show('기본 사진으로 변경했어요.'),
    );

  return {
    // 카카오가 http 주소를 주는 경우가 있어 https 로 연다.
    url: profile?.profileImageUrl?.replace(/^http:/, 'https:') ?? null,
    uploaded: (profile?.profileImageFileId ?? null) !== null,
    busy,
    change,
    reset,
  };
}
