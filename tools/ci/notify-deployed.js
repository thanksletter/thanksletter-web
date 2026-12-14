import { findChange, run, sendSlack } from './slack.js';

const { GITHUB_SHA: sha, IMAGE_TAG: imageTag, RUN_URL: runUrl } = process.env;

run(async () => {
  const change = await findChange(sha);
  await sendSlack([
    '*✅ [TL Web] 배포 완료*',
    `<${change.url}|${change.title}>`,
    `> 이미지 태그 \`${imageTag}\` · <${runUrl}|로그 보기>`,
  ]);
  console.log('Slack message sent: deploy');
});
