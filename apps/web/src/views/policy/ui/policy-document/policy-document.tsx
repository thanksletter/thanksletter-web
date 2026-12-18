import type { PolicyDocument as PolicyDocumentData } from '../../model/policy-document';
import styles from '../policy-page.module.scss';
import { PolicyArticle } from './policy-article';
import { PolicyBlocks } from './policy-blocks';
import { PolicyChapter } from './policy-chapter';
import { PolicyDemoNotice } from './policy-demo-notice';
import { PolicyFoot } from './policy-foot';
import { PolicyHeader } from './policy-header';

type PolicyDocumentProps = {
  document: PolicyDocumentData;
};

export function PolicyDocument({ document }: PolicyDocumentProps) {
  return (
    <article className={styles.policy}>
      <PolicyDemoNotice />
      <PolicyHeader
        title={document.title}
        effectiveDate={document.effectiveDate}
        lead={document.lead}
      />
      {document.chapters.map((chapter) => (
        <PolicyChapter key={chapter.title} title={chapter.title}>
          {chapter.blocks && <PolicyBlocks blocks={chapter.blocks} />}
          {chapter.articles?.map((article) => (
            <PolicyArticle key={article.title} title={article.title}>
              <PolicyBlocks blocks={article.blocks} />
            </PolicyArticle>
          ))}
        </PolicyChapter>
      ))}
      <PolicyFoot link={document.link} />
    </article>
  );
}
