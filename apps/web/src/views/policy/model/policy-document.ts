export type PolicyArticleData = {
  title: string;
  text?: string[];
  items?: string[];
};

export type PolicyChapterData =
  { title: string; articles: PolicyArticleData[] } | { title: string; text: string };

export type PolicyLink = {
  href: string;
  label: string;
};

export type PolicyDocument = {
  title: string;
  lead: string;
  chapters: PolicyChapterData[];
  link: PolicyLink;
};
