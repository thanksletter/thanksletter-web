export type PolicyListItem = string | { text: string; items: string[] };

export type PolicyBlock =
  | { type: 'text'; lines: string[] }
  | { type: 'list'; ordered: boolean; items: PolicyListItem[] }
  | { type: 'table'; head: string[]; rows: string[][] };

export type PolicyArticleData = {
  title: string;
  blocks: PolicyBlock[];
};

export type PolicyChapterData = {
  title: string;
  blocks?: PolicyBlock[];
  articles?: PolicyArticleData[];
};

export type PolicyLink = {
  href: string;
  label: string;
};

export type PolicyDocument = {
  title: string;
  effectiveDate: string;
  lead?: string;
  chapters: PolicyChapterData[];
  link: PolicyLink;
};
