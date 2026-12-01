// Configuração ESLint compartilhada por todo o monorepo (CLAUDE.md, seções 3 e 8).
import js from '@eslint/js';
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import { defineConfig } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import importX from 'eslint-plugin-import-x';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// O domínio e o motor de prazos não podem ler o relógio do sistema: usam a porta Clock (ADR-013).
const proibirRelogioDoSistema = {
  files: [
    'modules/*/domain/**/*.ts',
    'modules/*/application/**/*.ts',
    'packages/motor-prazos/**/*.ts',
  ],
  ignores: ['**/*.test.ts', '**/*.spec.ts'],
  rules: {
    'no-restricted-syntax': [
      'error',
      {
        selector: "NewExpression[callee.name='Date']",
        message: 'Use a porta Clock do kernel em vez de new Date() (CLAUDE.md, seção 3).',
      },
      {
        selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
        message: 'Use a porta Clock do kernel em vez de Date.now() (CLAUDE.md, seção 3).',
      },
    ],
  },
};

export default defineConfig(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '**/.stryker-tmp/**', // sandbox do teste de mutação (Stryker)
      '**/reports/mutacao/**',
      '**/.next/**',
      '**/.turbo/**',
      // Código gerado (ex.: tipos do cliente da API em packages/contracts/gerado).
      '**/gerado/**',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  eslintComments.recommended,
  {
    plugins: { 'import-x': importX },
    languageOptions: {
      parserOptions: { projectService: true },
      globals: globals.node,
    },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-nocheck': true, 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      // Módulos do NestJS são classes só com decorator (@Module), o padrão do framework.
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      // Nova no strictTypeChecked do typescript-eslint 8.73 (01/12/2026): o NestJS tipa as opções
      // de inicialização como classe e espera objeto literal, e os testes usam dublês estruturais
      // dos casos de uso. Fica desligada como antes da atualização; adotar é a pendência PZ-378.
      '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
      // Desativar uma regra exige justificativa na mesma linha (CLAUDE.md, seção 3).
      '@eslint-community/eslint-comments/require-description': 'error',
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'import-x/no-duplicates': 'error',
    },
  },
  proibirRelogioDoSistema,
  // O Prisma só é usado dentro de packages/db: o resto acessa dados pela Transacao do Banco, que
  // sempre define o tenant (HU05, ADR-003). Nenhum repositório usa o PrismaClient cru.
  {
    files: ['**/*.ts'],
    ignores: ['packages/db/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@prisma/*', '**/gerado/prisma/**'],
              message:
                'Use Banco/BancoSistema e a Transacao de @pz/db, nunca o Prisma direto (ADR-003).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
  },
  prettier,
);
