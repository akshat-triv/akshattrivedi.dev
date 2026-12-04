import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    // Owner-deployed Deno/Express reference copy — not app TypeScript.
    ignores: ['docs/chess-server.deploy.ts'],
  },
)
