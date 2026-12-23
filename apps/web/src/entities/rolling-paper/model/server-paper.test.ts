import { describe, expect, it } from 'vitest';

import { contentBody, layoutBody, paperBody, toBackground, toNote } from './server-paper';

describe('server-paper', () => {
  it('서버 포스트잇을 화면 포스트잇으로 바꾼다', () => {
    expect(
      toNote({
        postItId: 'abcdEFGH12',
        authorName: '지민',
        authorUserSeq: 7,
        mine: false,
        content: '고마워요',
        colorCode: 'PINK',
        displayStyle: 'TEXT',
        textSize: 'L',
        positionX: 120,
        positionY: 80,
        width: 220,
        height: 140,
        rotation: -3,
      }),
    ).toEqual({
      id: 'abcdEFGH12',
      author: '지민',
      authorUserSeq: 7,
      mine: false,
      x: 120,
      y: 80,
      color: 'pink',
      tilt: -3,
      text: '고마워요',
      style: 'text',
      size: 'l',
      width: 220,
      height: 140,
    });
  });

  it('배경 값을 소문자로 바꾼다', () => {
    expect(toBackground('LAVENDER', 'GRID')).toEqual({ paint: 'lavender', pattern: 'grid' });
    expect(toBackground('MINT', 'HANJI')).toEqual({ paint: 'mint', pattern: 'hanji' });
  });

  it('포스트잇 내용을 서버 형식으로 바꾸고 크기를 정수로 맞춘다', () => {
    expect(
      contentBody({ text: '안녕', color: 'blue', style: 'note', size: 'm', width: 220.6 }),
    ).toEqual({
      content: '안녕',
      colorCode: 'BLUE',
      displayStyle: 'NOTE',
      textSize: 'M',
      width: 221,
      height: 140,
    });
  });

  it('배치를 서버 범위로 맞춘다', () => {
    expect(layoutBody({ x: -4.2, y: 10.5, tilt: 190 })).toEqual({
      positionX: 0,
      positionY: 11,
      rotation: -170,
    });
  });

  it('롤링 페이퍼 설정을 서버 형식으로 바꾼다', () => {
    expect(
      paperBody({ title: ' 개발팀 ', desc: '  ', background: { paint: 'sky', pattern: 'dots' } }),
    ).toEqual({
      title: '개발팀',
      description: null,
      backgroundColor: 'SKY',
      backgroundPattern: 'DOTS',
    });
  });
});
