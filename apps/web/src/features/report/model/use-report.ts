import { useState } from 'react';

export function useReport() {
  const [reason, setReason] = useState('');
  return {
    reason,
    setReason,
    clear: () => setReason(''),
    submit: () => '신고가 접수됐어요. 운영팀이 확인할게요.',
  };
}
