import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: [
      'dist/**/*',
      'dist-campanas/**/*',
      'dist-admin/**/*',
      'dist-rvoe/**/*',
      'node_modules/**/*',
      'src/**/*',
    ],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
