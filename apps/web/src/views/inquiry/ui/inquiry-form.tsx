import { Button, ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import {
  INQUIRY_CONTENT_MAX,
  INQUIRY_CONTENT_MIN,
  INQUIRY_TITLE_MAX,
  INQUIRY_TYPES,
} from '../model/inquiry';
import type { useInquiryForm } from '../model/use-inquiry-form';
import styles from './inquiry.module.scss';
import { InquiryPhotos } from './inquiry-photos';

type InquiryFormProps = { form: ReturnType<typeof useInquiryForm> };

export function InquiryForm({ form }: InquiryFormProps) {
  const { draft, update } = form;
  return (
    <form
      className={styles.inquiry}
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <p className={styles.inquiryLead}>
        서비스를 이용하며 불편했던 점이나 궁금한 점을 남겨 주세요.
      </p>
      <fieldset className={styles.inquirySection}>
        <legend className={styles.inquiryLabel}>문의 유형</legend>
        <div className={styles.inquiryTypes}>
          {INQUIRY_TYPES.map((type) => (
            <label key={type.value} className={styles.inquiryType}>
              <input
                className={cx(ui.visuallyHidden, styles.inquiryTypeInput)}
                type="radio"
                name="inquiry-type"
                value={type.value}
                checked={draft.type === type.value}
                onChange={() => update({ type: type.value })}
              />
              {type.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles.inquirySection}>
        <label className={styles.inquiryLabel} htmlFor="inquiry-title">
          제목
        </label>
        <input
          className={styles.inquiryInput}
          id="inquiry-title"
          maxLength={INQUIRY_TITLE_MAX}
          placeholder="어떤 내용인지 짧게 적어 주세요"
          value={draft.title}
          onChange={(event) => update({ title: event.target.value })}
        />
      </div>
      <div className={styles.inquirySection}>
        <label className={styles.inquiryLabel} htmlFor="inquiry-content">
          내용
        </label>
        <textarea
          className={styles.inquiryTextarea}
          id="inquiry-content"
          maxLength={INQUIRY_CONTENT_MAX}
          placeholder={`${INQUIRY_CONTENT_MIN}자 이상 입력해 주세요`}
          value={draft.content}
          onChange={(event) => update({ content: event.target.value })}
        />
        <p className={styles.inquiryCount}>
          <span>{draft.content.length}</span>/{INQUIRY_CONTENT_MAX}
        </p>
      </div>
      <InquiryPhotos
        photos={form.photos}
        error={form.photoError}
        onFiles={form.addPhotos}
        onRemove={form.removePhoto}
      />
      <Button
        className={styles.inquirySubmit}
        type="submit"
        block
        disabled={!form.ready || form.submitting}
      >
        {form.submitting ? '보내는 중' : '문의 보내기'}
      </Button>
    </form>
  );
}
