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
  if (missing.length > 0) throw new Error(`Missing deploy settings: ${missing.join(', ')}`);
}

function registerTaskDefinition() {
  const { taskDefinition } = aws(['ecs', 'describe-task-definition', '--task-definition', family]);
  const container = taskDefinition.containerDefinitions.find((item) => item.name === containerName);
  if (!container) throw new Error(`Task definition has no ${containerName} container.`);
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
    if (!deployment)
      throw new Error('New deployment was canceled and rolled back to the previous version.');
    console.log(
      `Deploy status: ${deployment.rolloutState} (running ${deployment.runningCount}/${deployment.desiredCount})`,
    );
    if (deployment.rolloutState === 'COMPLETED') {
      if (deployment.desiredCount === 0)
        throw new Error('Deploy completed with no running tasks because the desired count is 0.');
      return;
    }
    if (deployment.rolloutState === 'FAILED')
      throw new Error(`Deploy failed: ${deployment.rolloutStateReason}`);
    await sleep(POLL_INTERVAL_MS);
  }
  throw new Error('Deploy did not complete within the time limit.');
}

run(async () => {
  requireSettings();
  const taskDefinitionArn = registerTaskDefinition();
  console.log(`Task definition registered: ${taskDefinitionArn.split('/').pop()}`);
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
  console.log('Deploy completed');
});
