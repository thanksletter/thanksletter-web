import { describe, expect, it } from 'vitest';

import { dataUrlToBlob } from './data-url';

describe('dataUrlToBlob', () => {
  it('사진 주소의 형식과 크기를 그대로 담는다', () => {
    const blob = dataUrlToBlob(`data:image/jpeg;base64,${btoa('photo')}`);

    expect(blob.type).toBe('image/jpeg');
    expect(blob.size).toBe('photo'.length);
  });
});
