import { INQUIRY_TYPES, type InquiryType } from './inquiry';

export type InquiryAnswer = { content: string; answeredAt: string };

export type InquirySummary = {
  inquirySeq: number;
  type: InquiryType;
  title: string;
  answered: boolean;
  createdAt: string;
  answeredAt: string | null;
};

export type InquiryDetail = {
  inquirySeq: number;
  type: InquiryType;
  title: string;
  content: string;
  photos: { fileId: string; url: string }[];
  createdAt: string;
  answer: InquiryAnswer | null;
};

export const inquiryTypeLabel = (type: InquiryType) =>
  INQUIRY_TYPES.find((item) => item.value === type)?.label ?? '기타';
