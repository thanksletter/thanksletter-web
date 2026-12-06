export type Payload<T> = {
  code: number;
  message: string;
  data?: T | null;
};

export class EmptyResponseError extends Error {
  constructor() {
    super('응답 본문이 없습니다.');
    this.name = 'EmptyResponseError';
  }
}

export function readData<T>(payload: Payload<T> | undefined): T {
  if (payload?.data === undefined || payload.data === null) {
    throw new EmptyResponseError();
  }
  return payload.data;
}

export async function unwrap<T>(call: Promise<{ data?: Payload<T> }>): Promise<T> {
  const { data: payload } = await call;
  return readData(payload);
}
