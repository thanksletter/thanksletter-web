export const SITE_URL = 'https://www.thanksletter.com';

export const SITE_NAME = 'Thanks Letter';

export const SITE_DESCRIPTION =
  '고마운 마음을, 늦지 않게 전해요. 감사 편지와 롤링 페이퍼를 함께 써 보세요.';

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export const SITE_SHARE_IMAGE = {
  url: '/og-image.png',
  ...SHARE_IMAGE_SIZE,
  alt: 'Thanks Letter, 고마운 마음을 늦지 않게 전해요',
};
