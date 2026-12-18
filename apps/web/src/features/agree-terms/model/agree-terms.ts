import { markWelcomePending, saveTerms } from '@/entities/user';

export function agreeToTerms() {
  saveTerms();
  markWelcomePending();
}
