import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { type Payload, readData } from '@thanksletter/api';

import { http } from '@/shared/api/api-client';
import { type PhotoUpload, putPhoto } from '@/shared/api/put-photo';

import type { InquiryType } from '../model/inquiry';
import type { InquiryDetail, InquirySummary } from '../model/inquiry-list';

const INQUIRIES = '/api/inquiries';

export const INQUIRY_LIMIT = 20;

export const inquiryKeys = {
  all: (userId: string) => ['inquiries', userId] as const,
  list: (userId: string) => [...inquiryKeys.all(userId), 'list'] as const,
  detail: (userId: string, inquirySeq: number) =>
    [...inquiryKeys.all(userId), 'detail', inquirySeq] as const,
};

export const inquiryPages = (userId: string) =>
  infiniteQueryOptions({
    queryKey: inquiryKeys.list(userId),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam, signal }) => {
      const searchParams =
        pageParam === undefined
          ? { limit: INQUIRY_LIMIT }
          : { limit: INQUIRY_LIMIT, index: pageParam };
      return readData(
        await http.get(INQUIRIES, { searchParams, signal }).json<Payload<InquirySummary[]>>(),
      );
    },
    getNextPageParam: (page) =>
      page.length >= INQUIRY_LIMIT ? page.at(-1)?.inquirySeq : undefined,
  });

export const inquiryDetailQuery = (userId: string, inquirySeq: number) =>
  queryOptions({
    queryKey: inquiryKeys.detail(userId, inquirySeq),
    queryFn: async ({ signal }) =>
      readData(
        await http.get(`${INQUIRIES}/${inquirySeq}`, { signal }).json<Payload<InquiryDetail>>(),
      ),
  });

async function uploadInquiryPhotos(files: File[]) {
  if (files.length === 0) return [];
  const photos = files.map((file) => ({ contentType: file.type, fileSize: file.size }));
  const uploads = readData(
    await http
      .post(`${INQUIRIES}/photos/upload-urls`, { json: { photos } })
      .json<Payload<PhotoUpload[]>>(),
  );
  await Promise.all(
    uploads.map((upload, index) => putPhoto(upload.uploadUrl, files[index] ?? new Blob())),
  );
  return uploads.map((upload) => upload.fileId);
}

export type RegisterInquiryInput = {
  type: InquiryType;
  title: string;
  content: string;
  files: File[];
};

export async function registerInquiry({ type, title, content, files }: RegisterInquiryInput) {
  const fileIds = await uploadInquiryPhotos(files);
  const result = readData(
    await http
      .post(INQUIRIES, { json: { type, title: title.trim(), content: content.trim(), fileIds } })
      .json<Payload<{ inquirySeq: number }>>(),
  );
  return result.inquirySeq;
}
