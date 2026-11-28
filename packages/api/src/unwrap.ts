export class EmptyResponseError extends Error {
  constructor() {
    super('응답 본문이 없습니다.');
    this.name = 'EmptyResponseError';
  }
}

export async function unwrap<T>(call: Promise<{ data?: T }>): Promise<T> {
  const { data } = await call;
  if (data === undefined) {
    throw new EmptyResponseError();
  }
  return data;
}
