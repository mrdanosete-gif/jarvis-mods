export type Pending = { said: string; rule: string | null }

declare module 'claude-code' {
  interface PluginState {
    reflect: { pending: Pending | null; saved: string | null }
  }
}
