import { fromSxzz } from '@magicdawn/eslint-config'
import oxlint from 'eslint-plugin-oxlint'

export default fromSxzz(undefined, ...oxlint.buildFromOxlintConfigFile(import.meta.dirname + '/.oxlintrc.json'), {
  rules: {
    // Cannot assign to read only property 'no-debugger' of object '#<Object>'
    // let eslint handle this
    '@typescript-eslint/consistent-type-assertisons': 'off',
    'no-debugger': 'error',
    'unicorn/prefer-modern-dom-apis': 'off',
    'unicorn/prefer-default-parameters': 'off',
    'baseline-js/use-baseline': 'off',
    'e18e/ban-dependencies': ['off', { allowed: ['axios'] }],
    'unocss/order': [
      'warn',
      { unoFunctions: ['clsx', 'unoMerge', 'useUnoMerge'], unoVariables: ['^cls', 'ClassNames?$', '^C$'] },
    ],
  },
})
