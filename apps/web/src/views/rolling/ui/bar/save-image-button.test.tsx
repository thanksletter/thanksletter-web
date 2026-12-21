import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SaveImageButton } from './save-image-button';

describe('이미지 저장 버튼', () => {
  afterEach(cleanup);

  it('누르면 저장을 요청합니다.', () => {
    const onClick = vi.fn();
    render(<SaveImageButton hidden={false} disabled={false} onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: '이미지로 저장' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('저장 중에는 누를 수 없습니다.', () => {
    render(<SaveImageButton hidden={false} disabled onClick={vi.fn()} />);
    expect(screen.getByRole('button', { name: '이미지로 저장' })).toBeDisabled();
  });
});
