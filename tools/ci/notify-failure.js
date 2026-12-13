import { findChange, run, sendSlack } from './slack.js';

const {
  GITHUB_SHA: sha,
  PR_TITLE: pullTitle,
  PR_URL: pullUrl,
  RUN_URL: runUrl,
  FAILURE_MESSAGE: failureMessage,
  LOG_LABEL: logLabel,
} = process.env;

run(async () => {
  const change = pullUrl ? { title: pullTitle, url: pullUrl } : await findChange(sha);
  await sendSlack([
    `*${failureMessage}*`,
    `<${change.url}|${change.title}>`,
    `> <${runUrl}|${logLabel}>`,
  ]);
  console.log(`Slack message sent: ${failureMessage}`);
});
