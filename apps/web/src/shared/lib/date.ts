export function today() {
  const now = new Date();
  return `${now.getMonth() + 1}월 ${now.getDate()}일`;
}
