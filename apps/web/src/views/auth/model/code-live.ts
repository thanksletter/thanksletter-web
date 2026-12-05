import type { RefObject } from 'react';

export type CodeLive = {
  expiresAt: number;
  resendAt: number;
  attempts: number;
  ticker: number;
  autofill: number;
  complete: number;
  code: string;
  disabled: boolean;
};

export type CodeLiveRef = RefObject<CodeLive>;

export const initialCodeLive = (): CodeLive => ({
  expiresAt: 0,
  resendAt: 0,
  attempts: 0,
  ticker: 0,
  autofill: 0,
  complete: 0,
  code: '',
  disabled: false,
});
