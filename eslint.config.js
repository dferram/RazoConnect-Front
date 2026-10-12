const globals = require('globals');

module.exports = [
  { ignores: ['node_modules/**', 'coverage/**', 'tenants_views/**', 'developer_panel/**'] },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
    rules: {
      'no-undef': 'error',
      'no-unreachable': 'error',
      'no-dupe-args': 'error',
      'no-dupe-keys': 'error',
      'no-unsafe-finally': 'error',
      'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
    },
  },
  { files: ['tests/**/*.js', 'jest.setup.js'], languageOptions: { globals: { ...globals.jest, ...globals.browser } } },
];
