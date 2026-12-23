export function today() {
  const now = new Date();
  return `${now.getMonth() + 1}월 ${now.getDate()}일`;
}

export function longDate(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function shortDate(value: string) {
  const date = new Date(value);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}
