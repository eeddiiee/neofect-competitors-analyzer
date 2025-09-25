module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: ['./tsconfig.json'],
  },
  extends: [
    'next/core-web-vitals',
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'prettier'
  ],
  plugins: ['@typescript-eslint'],
  rules: {
    '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    '@typescript-eslint/no-explicit-any': 'off',
    'import/order': [
      'warn',
      {
        'groups': [['builtin', 'external'], ['internal'], ['parent', 'sibling', 'index']],
        'newlines-between': 'always',
        'alphabetize': { order: 'asc', caseInsensitive: true },
        'pathGroups': [
          {
            pattern: '@/**',
            group: 'internal'
          }
        ],
        'pathGroupsExcludedImportTypes': ['builtin']
      }
    ],
    'react/react-in-jsx-scope': 'off'
  },
  settings: {
    next: {
      rootDir: ['app/'],
    },
    react: {
      version: 'detect',
    },
  },
  ignorePatterns: ['.next', 'node_modules', 'supabase/.temp'],
};
