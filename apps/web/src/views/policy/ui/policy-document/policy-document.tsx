import type { PolicyDocument as PolicyDocumentData } from '../../model/policy-document';
import styles from '../policy-page.module.scss';
import { PolicyArticle } from './policy-article';
import { PolicyChapter } from './policy-chapter';
import { PolicyDemoNotice } from './policy-demo-notice';
import { PolicyFoot } from './policy-foot';
import { PolicyHeader } from './policy-header';
import { PolicyList } from './policy-list';
import { PolicyText } from './policy-text';

type PolicyDocumentProps = {
  document: PolicyDocumentData;
};

export function PolicyDocument({ document }: PolicyDocumentProps) {
  return (
    <article className={styles.policy}>
      <PolicyDemoNotice />
      <PolicyHeader title={document.title} lead={document.lead} />
      {document.chapters.map((chapter) => (
        <PolicyChapter key={chapter.title} title={chapter.title}>
          {'text' in chapter ? (
            <PolicyText lines={[chapter.text]} />
          ) : (
            chapter.articles.map((article) => (
              <PolicyArticle key={article.title} title={article.title}>
                {article.text && <PolicyText lines={article.text} />}
                {article.items && <PolicyList items={article.items} />}
              </PolicyArticle>
            ))
          )}
        </PolicyChapter>
      ))}
      <PolicyFoot link={document.link} />
    </article>
  );
}
