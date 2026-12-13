import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

import { run } from './slack.js';

const {
  ECS_CLUSTER: cluster,
  ECS_SERVICE: service,
  ECS_TASK_FAMILY: family,
  ECS_CONTAINER: containerName,
  IMAGE: image,
} = process.env;

const REGISTER_KEYS = [
  'family',
  'taskRoleArn',
  'executionRoleArn',
  'networkMode',
  'containerDefinitions',
  'volumes',
  'placementConstraints',
  'requiresCompatibilities',
  'cpu',
  'memory',
  'runtimePlatform',
];
const POLL_INTERVAL_MS = 15_000;
const TIMEOUT_MS = 15 * 60_000;

function aws(args) {
  return JSON.parse(execFileSync('aws', [...args, '--output', 'json'], { encoding: 'utf8' }));
}

function requireSettings() {
  const missing = Object.entries({
    ECS_CLUSTER: cluster,
    ECS_SERVICE: service,
    ECS_TASK_FAMILY: family,
    ECS_CONTAINER: containerName,
    IMAGE: image,
  })
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length > 0) throw new Error(`배포 설정값이 없습니다: ${missing.join(', ')}`);
}

function registerTaskDefinition() {
  const { taskDefinition } = aws(['ecs', 'describe-task-definition', '--task-definition', family]);
  const container = taskDefinition.containerDefinitions.find((item) => item.name === containerName);
  if (!container) throw new Error(`작업 정의에 ${containerName} 컨테이너가 없습니다.`);
  container.image = image;
  const input = Object.fromEntries(
    REGISTER_KEYS.filter((key) => taskDefinition[key] !== undefined).map((key) => [
      key,
      taskDefinition[key],
    ]),
  );
  const registered = aws([
    'ecs',
    'register-task-definition',
    '--cli-input-json',
    JSON.stringify(input),
  ]);
  return registered.taskDefinition.taskDefinitionArn;
}

async function waitForRollout(taskDefinitionArn) {
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    const { services } = aws([
      'ecs',
      'describe-services',
      '--cluster',
      cluster,
      '--services',
      service,
    ]);
    const deployment = services[0].deployments.find(
      (item) => item.taskDefinition === taskDefinitionArn,
    );
    if (!deployment) throw new Error('새 배포가 취소되고 이전 버전으로 되돌아갔습니다.');
    console.log(
      `배포 상태: ${deployment.rolloutState} (실행 ${deployment.runningCount}/${deployment.desiredCount})`,
    );
    if (deployment.rolloutState === 'COMPLETED') return;
    if (deployment.rolloutState === 'FAILED')
      throw new Error(`배포에 실패했습니다: ${deployment.rolloutStateReason}`);
    await sleep(POLL_INTERVAL_MS);
  }
  throw new Error('배포가 제한 시간 안에 완료되지 않았습니다.');
}

run(async () => {
  requireSettings();
  const taskDefinitionArn = registerTaskDefinition();
  console.log(`작업 정의 등록 완료: ${taskDefinitionArn.split('/').pop()}`);
  aws([
    'ecs',
    'update-service',
    '--cluster',
    cluster,
    '--service',
    service,
    '--task-definition',
    taskDefinitionArn,
  ]);
  await waitForRollout(taskDefinitionArn);
  console.log('배포 완료');
});
