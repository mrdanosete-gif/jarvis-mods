import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Helper } from '../types'
import { panel } from './art'

const isRunning = atom({ plugin: 'progreso', key: 'isRunning' } as const, false)
const startedAt = atom({ plugin: 'progreso', key: 'startedAt' } as const, 0)
const now = atom({ plugin: 'progreso', key: 'now' } as const, 0)
const tools = atom({ plugin: 'progreso', key: 'tools' } as const, 0)
const helpers = atom({ plugin: 'progreso', key: 'helpers' } as const, [], { shape: 'helpers-1' })

const short = (model: string) =>
  /haiku/i.test(model) ? 'Haiku' : /sonnet/i.test(model) ? 'Sonnet' : /opus/i.test(model) ? 'Opus' : /fable/i.test(model) ? 'Fable' : model

const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))

  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`
}

export const register: Register = on => {
  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      const t = await $.clock.now()
      await update($, isRunning, () => true)
      await update($, startedAt, () => t)
      await update($, now, () => t)
      await update($, tools, () => 0)
      await update($, helpers, () => [])
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      await update($, isRunning, () => false)
    } else {
      const id = e.agentId
      await update($, helpers, list => list.map(h => (h.id === id ? { ...h, isDone: true } : h)))
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    await update($, tools, n => n + 1)

    return next(e)
  })

  on('agent.spawn', async ($, e, next) => {
    const res = await next(e)

    if (res.deny === undefined && res.agentId !== undefined) {
      const one: Helper = { id: res.agentId, what: e.description || e.subagentType, model: short(res.model), tokens: 0, isDone: false }
      await update($, helpers, list => [...list, one].slice(-12))
    }

    return res
  })

  on('agent.report', async ($, e, next) => {
    const id = e.agentId
    await update($, helpers, list => list.map(h => (h.id === id ? { ...h, isDone: true } : h)))

    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const res = yield* next(e)
    const id = e.agentId

    if (id !== undefined && res.usage !== null) {
      const u = res.usage
      const add = u.input_tokens + u.output_tokens + u.cache_creation_input_tokens
      await update($, helpers, list => list.map(h => (h.id === id ? { ...h, tokens: h.tokens + add } : h)))
    }

    return res
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!(await read($, isRunning))) {
      return next(e)
    }
    // Sin temporizador: el reloj corre dentro del SVG; aquí solo se redibuja
    // cuando cambia algo (una herramienta o un ayudante), así no parpadea.
    const took = Date.now() - (await read($, startedAt))
    const n = await read($, tools)
    const list = await read($, helpers)
    const working = list.filter(h => !h.isDone).length
    const detail = `${n} ${n === 1 ? 'herramienta' : 'herramientas'}${list.length > 0 ? ` · ayudantes ${list.length - working}/${list.length}` : ''}`
    const label = `Trabajando · ${clock(took)} · ${detail}`

    if (e.surface === 'desktop' || e.surface === 'mobile') {
      const ui = $.ui.resolve(e)
      const art = panel({ t: took / 1000, title: 'Trabajando', detail, rows: list, width: 720 })

      return <ui.Svg source={art.source} alt={label} width={720} height={art.height} />
    }
    const { Box, Progress, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        <Progress label={label} />
        {list.map(h => (
          <Text dimColor={h.isDone}>
            {h.isDone ? '✓' : '…'} {h.what} · {h.model} · {Math.round(h.tokens / 1000)} mil tokens
          </Text>
        ))}
      </Box>
    )
  })
}
