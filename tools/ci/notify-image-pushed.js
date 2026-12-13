import { findChange, run, sendSlack } from './slack.js';

const { GITHUB_SHA: sha, IMAGE_TAG: imageTag, RUN_URL: runUrl } = process.env;

run(async () => {
  const change = await findChange(sha);
  await sendSlack([
    '*✅ [TL Web] 이미지 푸시 완료*',
    `<${change.url}|${change.title}>`,
    `> 이미지 태그 \`${imageTag}\` · <${runUrl}|실행 로그 확인>`,
  ]);
  console.log('Slack 전송 완료: 이미지 푸시');
});
