'use client';

import { useMutation } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';

import { agreeTerms, REQUIRED_TERMS_CODES } from '@/entities/user';

export function useAgreeTerms(onAgreed: () => Promise<void>) {
  const toast = useToast();
  const mutation = useMutation({
    mutationFn: () => agreeTerms(REQUIRED_TERMS_CODES),
    onSuccess: onAgreed,
    onError: (error) => toast.show(readErrorMessage(error)),
  });

  return { agree: () => mutation.mutate(), pending: mutation.isPending };
}
