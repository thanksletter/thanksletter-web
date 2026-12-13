const STATUS_BY_ID: Record<string, string> = {
  'f-jimin': '새집 정리 중',
  'f-doyun': '하반기도 다들 고생 많았어요',
  'f-sua': '시험 기간',
  'f-minjun': '주말엔 클라이밍',
};

export const friendStatusText = (person?: { id?: string; status?: string } | null) =>
  person?.status ?? (person?.id ? STATUS_BY_ID[person.id] : undefined) ?? '';
