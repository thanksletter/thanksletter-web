export const onlyDigits = (value: string, max: number) => value.replace(/\D/g, '').slice(0, max);

export function formatPhone(digits: string) {
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export const isPhone = (digits: string) => /^010\d{8}$/.test(digits);
