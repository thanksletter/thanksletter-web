export function joinedText(joinedAt?: string | null) {
  const date = new Date(joinedAt ?? NaN);
  if (Number.isNaN(date.getTime())) return '';
  const month = date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    timeZone: 'Asia/Seoul',
  });
  return `${month} 가입`;
}
