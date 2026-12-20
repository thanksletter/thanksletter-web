import { useState } from 'react';

export function useRecipientPicker() {
  const [query, setQuery] = useState('');

  return { query, setQuery };
}

export type RecipientPicker = ReturnType<typeof useRecipientPicker>;
