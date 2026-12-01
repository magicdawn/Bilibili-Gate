import { fromSxzz } from '@magicdawn/eslint-config'
import oxlint from 'eslint-plugin-oxlint'

export default fromSxzz(undefined, ...oxlint.buildFromOxlintConfigFile(import.meta.dirname + '/.oxlintrc.json'), {
  rules: {
    // let eslint handle these:
    'no-debugger': 'error', // Cannot assign to read only property 'no-debugger' of object '#<Object>'
  },
}).overrideRules({
  '@typescript-eslint/consistent-type-assertisons': 'off',
  'unocss/order': [
    'warn',
    { unoFunctions: ['clsx', 'unoMerge', 'useUnoMerge'], unoVariables: ['^cls', 'ClassNames?$', '^C$'] },
  ],
  'unicorn/prefer-modern-dom-apis': 'off',
  'unicorn/prefer-default-parameters': 'off',
  'unicorn/prefer-logical-operator-over-ternary': 'off',
  'baseline-js/use-baseline': 'off',
  'e18e/ban-dependencies': ['off', { allowed: ['axios'] }],
})
