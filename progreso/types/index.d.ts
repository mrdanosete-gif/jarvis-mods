export type Helper = { id: string; what: string; model: string; tokens: number; isDone: boolean }

declare module 'claude-code' {
  interface PluginState {
    progreso: {
      isRunning: boolean
      startedAt: number
      now: number
      tools: number
      helpers: Shaped<Helper[]>
    }
  }
}
