import { findChange, run, sendSlack } from './slack.js';

const { GITHUB_SHA: sha, IMAGE_TAG: imageTag, RUN_URL: runUrl } = process.env;

run(async () => {
  const change = await findChange(sha);
  await sendSlack([
    '*✅ [TL Web] Deploy completed*',
    `<${change.url}|${change.title}>`,
    `> Image tag \`${imageTag}\` · <${runUrl}|View run logs>`,
  ]);
  console.log('Slack message sent: deploy');
});
