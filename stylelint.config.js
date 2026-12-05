const kebab = '^[a-z][a-z0-9]*(-[a-z0-9]+)*$';
const camel = '^[a-z][a-zA-Z0-9]*$';

export default {
  extends: ['stylelint-config-standard-scss', 'stylelint-config-css-modules'],
  ignoreFiles: ['**/node_modules/**', '**/.next/**', '**/dist/**', '**/coverage/**'],
  rules: {
    'selector-class-pattern': [kebab, { message: 'CSS 클래스 이름은 kebab-case로 작성합니다.' }],
    'custom-property-pattern': [kebab, { message: 'CSS 변수 이름은 kebab-case로 작성합니다.' }],
    'keyframes-name-pattern': [kebab, { message: 'keyframes 이름은 kebab-case로 작성합니다.' }],
    'selector-max-id': 0,
    'custom-property-empty-line-before': null,
    'value-keyword-case': [
      'lower',
      { camelCaseSvgKeywords: true, ignoreProperties: ['/^--font-/', 'font-family'] },
    ],
    'color-no-hex': [true, { message: '색은 tokens.css의 CSS 변수로 사용합니다.' }],
    'color-named': ['never', { message: '색은 tokens.css의 CSS 변수로 사용합니다.' }],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
      { message: '색은 tokens.css의 CSS 변수로 사용합니다.' },
    ],
  },
  overrides: [
    {
      files: [
        '**/*.module.scss',
        'packages/ui/src/styles/_*.scss',
        'apps/web/src/views/**/_*.scss',
      ],
      rules: {
        'selector-class-pattern': [
          camel,
          { message: 'CSS Module 클래스 이름은 camelCase로 작성합니다. (styles.fooBar)' },
        ],
        'selector-max-type': [0, { message: '요소 선택자 대신 클래스를 사용합니다.' }],
      },
    },
    {
      files: ['packages/ui/src/tokens.css'],
      rules: {
        'color-no-hex': null,
        'color-named': null,
        'function-disallowed-list': null,
      },
    },
  ],
};
