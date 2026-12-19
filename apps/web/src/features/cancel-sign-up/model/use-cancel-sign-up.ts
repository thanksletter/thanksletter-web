'use client';

import { useMutation } from '@tanstack/react-query';
import { readErrorMessage } from '@thanksletter/api';
import { useToast } from '@thanksletter/ui/toast';
import { useRouter } from 'next/navigation';

import { cancelSignUp, clearAll } from '@/entities/user';
import { routes } from '@/shared/config/routes';

export function useCancelSignUp() {
  const router = useRouter();
  const toast = useToast();
  const mutation = useMutation({
    mutationFn: cancelSignUp,
    onSuccess: () => {
      clearAll();
      router.replace(routes.home);
    },
    onError: (error) => toast.show(readErrorMessage(error)),
  });

  return { cancel: () => mutation.mutate(), pending: mutation.isPending };
}
