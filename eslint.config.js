const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  ...expoConfig,
  {
    rules: {
      // React Compiler rules are opt-in and fire false positives on standard patterns
      // (setState in effects, Animated.Value refs, Date.now() in render). Disable until
      // we opt into the React Compiler explicitly.
      'react-compiler/react-compiler': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/purity': 'off',
    },
  },
  {
    // lazy require() in infrastructure repos is intentional to avoid Firebase circular init
    files: ['src/infrastructure/**/*', 'src/presentation/context/AuthContext.tsx'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    ignores: ['node_modules/', 'functions/lib/', 'functions/node_modules/'],
  },
]);
