export const friendStatusText = (person?: { id?: string; status?: string } | null) =>
  person?.status ?? '';
