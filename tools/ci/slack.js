const {
  SLACK_WEBHOOK: webhook,
  GITHUB_TOKEN: token,
  GITHUB_REPOSITORY: repository,
  GITHUB_SERVER_URL: serverUrl = 'https://github.com',
} = process.env;

export async function github(path) {
  const response = await fetch(`https://api.github.com/repos/${repository}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) throw new Error(`GitHub API ${response.status}: ${path}`);
  return response.json();
}

export async function findChange(sha) {
  const [pull] = await github(`/commits/${sha}/pulls`);
  if (pull) return { title: pull.title, url: pull.html_url };
  const commit = await github(`/commits/${sha}`);
  return {
    title: commit.commit.message.split('\n')[0],
    url: `${serverUrl}/${repository}/commit/${sha}`,
  };
}

export async function sendSlack(lines) {
  if (!webhook) throw new Error('SLACK_WEBHOOK이 존재하지 않습니다.');
  const response = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: lines.join('\n'), unfurl_links: true, unfurl_media: true }),
  });
  if (!response.ok) throw new Error(`Slack ${response.status}: ${await response.text()}`);
}

export function run(main) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
