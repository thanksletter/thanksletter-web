export const REQUIRED_TERMS_CODES = ['SERVICE', 'PRIVACY'] as const;

export type TermsCode = (typeof REQUIRED_TERMS_CODES)[number];
