import { LineField } from '@thanksletter/ui';
import type { RefObject } from 'react';

type KakaoNameFieldProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
};

export function KakaoNameField({ inputRef, value, onChange }: KakaoNameFieldProps) {
  return (
    <LineField
      ref={inputRef}
      id="kakao-name"
      label="카카오 프로필 이름"
      type="text"
      maxLength={20}
      value={value}
      onValueChange={onChange}
      autoComplete="nickname"
    />
  );
}
