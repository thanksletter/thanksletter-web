import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import {
  fetchSharePreview,
  isShareKind,
  readShareToken,
  type ShareKind,
  type SharePreview,
} from '@/shared/api/share-preview';
import { SHARE_IMAGE_SIZE, SITE_NAME } from '@/shared/config/site';
import {
  avatarInitial,
  headlineFontSize,
  loadAvatarDataUrl,
  SHARE_FALLBACK_CACHE_CONTROL,
  SHARE_IMAGE_CACHE_CONTROL,
  shareHeadline,
  shareLabel,
} from '@/shared/lib/share-image';

export const dynamic = 'force-dynamic';

const FONT_NAME = 'Pretendard';

const FONT_PATH = join(
  process.cwd(),
  'node_modules/pretendard/dist/public/static/Pretendard-Bold.otf',
);

const FALLBACK_IMAGE_PATH = join(process.cwd(), 'public/og-image.png');

const LOGO_PATH = join(process.cwd(), 'public/brand/logo-mark.png');

let fontData: Promise<ArrayBuffer> | null = null;

function loadFont(): Promise<ArrayBuffer> {
  fontData ??= readFile(FONT_PATH)
    .then((bytes) => new Uint8Array(bytes).buffer)
    .catch((error: unknown) => {
      fontData = null;
      throw error;
    });
  return fontData;
}

async function loadLogo(): Promise<string | null> {
  try {
    const bytes = await readFile(LOGO_PATH);
    return `data:image/png;base64,${bytes.toString('base64')}`;
  } catch {
    return null;
  }
}

async function fallbackImage(): Promise<Response> {
  try {
    const bytes = await readFile(FALLBACK_IMAGE_PATH);
    return new Response(new Uint8Array(bytes), {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': SHARE_FALLBACK_CACHE_CONTROL },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}

type ShareCardProps = {
  label: string;
  headline: string[];
  nickname: string;
  avatar: string | null;
  logo: string | null;
};

function ShareCard({ label, headline, nickname, avatar, logo }: ShareCardProps) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        position: 'relative',
        alignItems: 'center',
        padding: '0 96px',
        background: 'linear-gradient(135deg, #8cc4fc 0%, #64adf6 55%, #4d9bf1 100%)',
        fontFamily: FONT_NAME,
        color: '#ffffff',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -260,
          right: -160,
          width: 620,
          height: 620,
          borderRadius: 9999,
          background: 'rgba(255, 255, 255, 0.10)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -300,
          left: -140,
          width: 560,
          height: 560,
          borderRadius: 9999,
          background: 'rgba(255, 255, 255, 0.08)',
        }}
      />
      <div
        style={{
          display: 'flex',
          flexShrink: 0,
          width: 300,
          height: 300,
          borderRadius: 9999,
          padding: 10,
          background: 'rgba(255, 255, 255, 0.85)',
          boxShadow: '0 24px 60px rgba(30, 90, 170, 0.25)',
        }}
      >
        {avatar ? (
          <img
            src={avatar}
            alt={nickname}
            width={280}
            height={280}
            style={{ width: 280, height: 280, borderRadius: 9999, objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              width: 280,
              height: 280,
              borderRadius: 9999,
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #eaf4ff 0%, #d4e8ff 100%)',
              color: '#5aa2f2',
              fontSize: 128,
            }}
          >
            {avatarInitial(nickname)}
          </div>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          marginLeft: 72,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex' }}>
          <div
            style={{
              display: 'flex',
              padding: '10px 24px',
              borderRadius: 9999,
              background: 'rgba(255, 255, 255, 0.22)',
              fontSize: 28,
            }}
          >
            {label}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: 28,
            fontSize: headlineFontSize(headline),
            lineHeight: 1.3,
            letterSpacing: -1,
          }}
        >
          {headline.map((line) => (
            <div key={line} style={{ display: 'block', wordBreak: 'keep-all', lineClamp: 2 }}>
              {line}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 44 }}>
          {logo ? (
            <img
              src={logo}
              alt=""
              width={44}
              height={44}
              style={{ width: 44, height: 44, marginRight: 12 }}
            />
          ) : null}
          <div style={{ display: 'flex', fontSize: 30, opacity: 0.9 }}>{SITE_NAME}</div>
        </div>
      </div>
    </div>
  );
}

async function renderShareImage(kind: ShareKind, preview: SharePreview): Promise<ArrayBuffer> {
  const [font, avatar, logo] = await Promise.all([
    loadFont(),
    loadAvatarDataUrl(preview.profileImageUrl),
    loadLogo(),
  ]);
  const image = new ImageResponse(
    <ShareCard
      label={shareLabel(kind)}
      headline={shareHeadline(kind, preview.nickname)}
      nickname={preview.nickname}
      avatar={avatar}
      logo={logo}
    />,
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [{ name: FONT_NAME, data: font, weight: 700, style: 'normal' }],
    },
  );
  return image.arrayBuffer();
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get('kind');
  const token = readShareToken(searchParams.get('token'));
  if (!isShareKind(kind) || !token) return fallbackImage();
  const preview = await fetchSharePreview(kind, token);
  if (!preview) return fallbackImage();
  try {
    const bytes = await renderShareImage(kind, preview);
    return new Response(bytes, {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': SHARE_IMAGE_CACHE_CONTROL },
    });
  } catch {
    return fallbackImage();
  }
}
