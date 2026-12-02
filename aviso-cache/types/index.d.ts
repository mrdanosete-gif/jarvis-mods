declare module 'claude-code' {
  interface PluginState {
    'aviso-cache': { lastEnd: number; context: number; now: number; isHidden: boolean }
  }
}
export type Marker = true
