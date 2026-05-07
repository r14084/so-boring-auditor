// Standalone eslint config for security-only scans, used by audit-static.
// Run: npx -y eslint --no-eslintrc -c <this-file> --ext .js,.ts,.mjs,.cjs src/
//
// We deliberately avoid the consumer's existing eslint config so we don't
// inherit project rules (or break on missing parser plugins).

module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2024,
    sourceType: 'module',
  },
  plugins: ['security', 'no-unsanitized'],
  rules: {
    'security/detect-eval-with-expression': 'error',
    'security/detect-non-literal-require': 'warn',
    'security/detect-non-literal-fs-filename': 'warn',
    'security/detect-child-process': 'warn',
    'security/detect-disable-mustache-escape': 'error',
    'security/detect-no-csrf-before-method-override': 'error',
    'security/detect-buffer-noassert': 'error',
    'security/detect-unsafe-regex': 'warn',
    'security/detect-pseudoRandomBytes': 'error',
    'security/detect-possible-timing-attacks': 'warn',
    'security/detect-object-injection': 'off', // very noisy; enable selectively
    'no-unsanitized/method': 'error',
    'no-unsanitized/property': 'error',
  },
};
