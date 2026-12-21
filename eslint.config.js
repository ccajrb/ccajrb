import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: [
      'dist/**/*',
      'dist-campanas/**/*',
      'dist-admin/**/*',
      'dist-rvoe/**/*',
      'dist-minisplit/**/*',
      'dist-belleza/**/*',
      'dist-reparacion-pc/**/*',
      'dist-cobranza/**/*',
      'dist-asistente-contable/**/*',
      'dist-asistente-educativo/**/*',
      'dist-capturista-de-datos/**/*',
      'dist-catalogo/**/*',
      'node_modules/**/*',
      'src/**/*',
    ],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
