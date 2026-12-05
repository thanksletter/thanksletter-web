'use client';

import { ConfirmDock, ui } from '@thanksletter/ui';
import { Layer, Sheet } from '@thanksletter/ui/layer';
import type { RefObject } from 'react';

import { KakaoBrand } from './kakao-brand';
import { KakaoCheck } from './kakao-check';
import { KakaoNameField } from './kakao-name-field';

export type KakaoLogin = {
  kakaoOpen: boolean;
  closeKakao: () => void;
  nameRef: RefObject<HTMLInputElement | null>;
  name: string;
  setName: (value: string) => void;
  agree: boolean;
  setAgree: (checked: boolean) => void;
  suspended: boolean;
  setSuspended: (checked: boolean) => void;
  canSubmit: boolean;
  submit: () => void;
};

type KakaoSheetProps = { login: KakaoLogin };

export function KakaoSheet({ login }: KakaoSheetProps) {
  return (
    <Layer
      open={login.kakaoOpen}
      onClose={login.closeKakao}
      data-name="kakao"
      aria-labelledby="kakao-title"
    >
      <Sheet panel>
        <KakaoBrand />
        <h2 className={ui.sheetTitle} id="kakao-title">
          Thanks Letter에
          <br />
          카카오계정으로 로그인
        </h2>
        <p className={ui.sheetBody}>
          데모 화면이에요. 실제 서비스에서는 카카오 로그인 화면으로 이동해요.
        </p>
        <KakaoNameField inputRef={login.nameRef} value={login.name} onChange={login.setName} />
        <KakaoCheck
          checked={login.agree}
          onChange={login.setAgree}
          label="[필수] 프로필 정보(프로필 이름) 제공 동의"
        />
        <KakaoCheck
          demo
          checked={login.suspended}
          onChange={login.setSuspended}
          label="[데모] 이용이 정지된 계정으로 로그인"
        />
        <ConfirmDock
          confirmLabel="동의하고 계속하기"
          variant="kakao"
          disabled={!login.canSubmit}
          onCancel={login.closeKakao}
          onConfirm={login.submit}
        />
      </Sheet>
    </Layer>
  );
}
