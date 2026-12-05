const TERMS_KEY = 'thanksletter.demo.terms';

export function agreedTerms() {
  try {
    return localStorage.getItem(TERMS_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveTerms() {
  try {
    localStorage.setItem(TERMS_KEY, '1');
  } catch {
    return;
  }
}
