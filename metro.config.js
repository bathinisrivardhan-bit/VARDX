const { getDefaultConfig } = require('expo/metro-config')
const { withNativewind } = require('nativewind/metro')

const config = getDefaultConfig(__dirname)
module.exports = withNativewind(config, {
  inlineVariables: {
    exclude: [
      '--vardx-background', '--vardx-surface', '--vardx-surface-secondary', '--vardx-border',
      '--vardx-border-strong', '--vardx-text-primary', '--vardx-text-secondary',
      '--vardx-accent-text', '--vardx-success', '--vardx-warning', '--vardx-danger',
    ],
  },
})
