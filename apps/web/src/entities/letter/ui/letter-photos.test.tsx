import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { LetterPhotos } from './letter-photos';

// jsdom has the dialog element but does not implement its modal methods.
Object.defineProperties(HTMLDialogElement.prototype, {
  showModal: {
    value(this: HTMLDialogElement) {
      this.open = true;
    },
    configurable: true,
  },
  close: {
    value(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
    configurable: true,
  },
});

const photos = ['/a.png', '/b.png', '/c.png'];

function renderPhotos() {
  render(<LetterPhotos photos={photos} className="photos" photoClassName="photo" />);
}

function viewer() {
  const dialog = document.querySelector<HTMLDialogElement>('dialog[aria-label="사진 크게 보기"]');
  if (!dialog) throw new Error('Missing photo viewer');
  return dialog;
}

describe('LetterPhotos', () => {
  afterEach(cleanup);

  it('사진을 누르면 그 사진을 크게 보여 준다', () => {
    renderPhotos();

    fireEvent.click(screen.getByRole('button', { name: '사진 2 크게 보기' }));

    expect(viewer()).toHaveAttribute('open');
    expect(screen.getByAltText('사진 2')).toHaveAttribute('src', '/b.png');
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
  });

  it('이전과 다음 버튼, 방향키로 사진을 넘기고 끝에서는 처음으로 돌아간다', () => {
    renderPhotos();
    fireEvent.click(screen.getByRole('button', { name: '사진 3 크게 보기' }));

    fireEvent.click(screen.getByRole('button', { name: '다음 사진' }));
    expect(screen.getByAltText('사진 1')).toHaveAttribute('src', '/a.png');

    fireEvent.keyDown(viewer(), { key: 'ArrowLeft' });
    expect(screen.getByAltText('사진 3')).toHaveAttribute('src', '/c.png');

    fireEvent.click(screen.getByRole('button', { name: '이전 사진' }));
    expect(screen.getByAltText('사진 2')).toBeInTheDocument();
  });

  it('밀어서 다음 사진으로 넘긴다', () => {
    renderPhotos();
    fireEvent.click(screen.getByRole('button', { name: '사진 1 크게 보기' }));

    const image = screen.getByAltText('사진 1');
    fireEvent.pointerDown(image, { clientX: 200 });
    fireEvent.pointerUp(image, { clientX: 100 });

    expect(screen.getByAltText('사진 2')).toBeInTheDocument();
  });

  it('닫기를 누르면 크게 보기를 닫는다', () => {
    renderPhotos();
    fireEvent.click(screen.getByRole('button', { name: '사진 1 크게 보기' }));

    fireEvent.click(screen.getByRole('button', { name: '닫기' }));

    expect(viewer()).not.toHaveAttribute('open');
  });

  it('사진이 한 장이면 넘기기 버튼을 보여 주지 않는다', () => {
    render(<LetterPhotos photos={['/a.png']} className="photos" photoClassName="photo" />);
    fireEvent.click(screen.getByRole('button', { name: '사진 1 크게 보기' }));

    expect(screen.queryByRole('button', { name: '다음 사진' })).toBeNull();
    expect(screen.queryByText('1 / 1')).toBeNull();
  });
});
