import eslintJs from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import pluginQuery from '@tanstack/eslint-plugin-query';
import pluginRouter from '@tanstack/eslint-plugin-router';
import prettierConfig from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const fsdLayers = ['app', 'views', 'pages', 'widgets', 'features', 'entities', 'shared'];
const slicedLayers = ['views', 'pages', 'widgets', 'features', 'entities'];

const fsdElements = [
  { type: 'routing', pattern: 'apps/web/app', partialMatch: false },
  ...fsdLayers.map((layer) =>
    slicedLayers.includes(layer)
      ? {
          type: layer,
          pattern: `apps/*/src/${layer}/*`,
          partialMatch: false,
          capture: ['appName', 'slice'],
        }
      : {
          type: layer,
          pattern: `apps/*/src/${layer}`,
          partialMatch: false,
          capture: ['appName'],
        },
  ),
  { type: 'package', pattern: 'packages/*', partialMatch: false, capture: ['packageName'] },
];

function sameAppLayers(layers) {
  return layers.map((layer) => ({
    element: {
      type: layer,
      captured: { appName: '{{ from.element.captured.appName }}' },
      ...(slicedLayers.includes(layer) ? { fileInternalPath: 'index.ts' } : {}),
    },
  }));
}

const fsdPolicies = [
  { allow: { to: { module: { origin: ['external', 'core'] } } } },
  { allow: { to: { element: { type: 'package' } } } },
  { allow: { dependency: { relationship: { to: 'internal' } } } },
  {
    from: { element: { type: 'routing' } },
    allow: {
      to: [
        { element: { type: ['app', 'shared'], captured: { appName: 'web' } } },
        { element: { type: 'views', captured: { appName: 'web' }, fileInternalPath: 'index.ts' } },
      ],
    },
  },
  {
    from: { element: { type: 'app' } },
    allow: { to: sameAppLayers(['views', 'pages', 'widgets', 'features', 'entities', 'shared']) },
  },
  {
    from: { element: { type: ['views', 'pages'] } },
    allow: { to: sameAppLayers(['widgets', 'features', 'entities', 'shared']) },
  },
  {
    from: { element: { type: 'widgets' } },
    allow: { to: sameAppLayers(['features', 'entities', 'shared']) },
  },
  {
    from: { element: { type: 'features' } },
    allow: { to: sameAppLayers(['entities', 'shared']) },
  },
  {
    from: { element: { type: 'entities' } },
    allow: { to: sameAppLayers(['shared']) },
  },
];

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/',
      '**/.next/',
      '**/dist/',
      '**/coverage/',
      '**/.turbo/',
      '**/next-env.d.ts',
      '**/routeTree.gen.ts',
      'packages/api/src/schema.gen.ts',
    ],
  },
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
  eslintJs.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
      globals: { ...globals.browser },
    },
  },
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, jsxA11y.flatConfigs.recommended],
  },
  ...pluginQuery.configs['flat/recommended'],
  {
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      curly: ['error', 'multi-line', 'consistent'],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-const': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['apps/web/**'],
    extends: [nextPlugin.configs['core-web-vitals']],
    settings: { next: { rootDir: 'apps/web' } },
    rules: { '@next/next/no-img-element': 'off' },
  },
  {
    files: ['apps/admin/**'],
    extends: [pluginRouter.configs['flat/recommended']],
  },
  {
    files: ['**/*.config.{js,ts}', '**/vitest.setup.ts'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['apps/*/src/**/*.{ts,tsx}', 'apps/web/app/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: {
          project: ['apps/web/tsconfig.json', 'apps/admin/tsconfig.json'],
          noWarnOnMultipleProjects: true,
        },
      },
      'boundaries/elements': fsdElements,
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: fsdPolicies,
          message:
            'FSD 규칙 위반: {{ from.element.type }}에서 {{ to.element.type }}을(를) import할 수 없습니다. 아래 레이어만, slice는 index.ts로만 import합니다. docs/architecture.md를 참고하세요.',
        },
      ],
    },
  },
  prettierConfig,
);
