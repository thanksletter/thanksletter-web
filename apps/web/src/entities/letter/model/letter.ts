export type LetterPerson = {
  name: string;
  uid?: string;
  tone?: number;
  self?: boolean;
};

export type SentStatus = 'read' | 'unread';

export type Letter = {
  code: string;
  from: LetterPerson;
  to: LetterPerson;
  body: string;
  date: string;
  short?: string;
  sign?: string;
  photos?: string[];
  fresh?: boolean;
  status?: SentStatus;
  readAt?: string;
  sentAt?: number;
};

export type Draft = {
  draftId?: string;
  recipient: LetterPerson | null;
  body?: string;
  sign?: string;
  photos?: string[];
  photoFileIds?: Record<string, string>;
  savedAt?: number;
  revision?: number;
  synced?: boolean;
  removeOn?: string;
  handoff?: boolean;
  done?: boolean;
};
