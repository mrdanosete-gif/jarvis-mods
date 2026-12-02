import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'
import { COLD, SAND } from './icon'

const lastEnd = atom({ plugin: 'aviso-cache', key: 'lastEnd' } as const, 0)
const context = atom({ plugin: 'aviso-cache', key: 'context' } as const, 0)
const now = atom({ plugin: 'aviso-cache', key: 'now' } as const, 0)
const isHidden = atom({ plugin: 'aviso-cache', key: 'isHidden' } as const, false)

// La caché de estas sesiones dura 1 hora; avisamos 5 minutos antes.
const TTL_MIN = 60
const WARN_MIN = 55
// Por debajo de esto releer la conversación cuesta poco: no molestamos.
const MIN_TOKENS = 30000

const thousands = (n: number) => `${Math.round(n / 1000)} mil`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await update($, now, () => Date.now())
    $.clock.every(60000, () => {
      void update($, now, () => Date.now())
    })

    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const res = yield* next(e)

    if (e.agentId === undefined && res.usage !== null) {
      const u = res.usage
      const size = u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens + u.output_tokens
      await update($, context, () => size)
    }

    return res
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      const t = await $.clock.now()
      await update($, lastEnd, () => t)
      await update($, now, () => t)
      await update($, isHidden, () => false)
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const end = await read($, lastEnd)
    const size = await read($, context)
    const t = await read($, now)

    if (end === 0 || size < MIN_TOKENS || (await read($, isHidden))) {
      return next(e)
    }
    const idle = Math.floor((t - end) / 60000)

    if (idle < WARN_MIN) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const isCold = idle >= TTL_MIN
    const text = isCold
      ? `Caché caducada (${idle} min parado): tu próximo mensaje releerá ~${thousands(size)} tokens. Si es otro tema, mejor una conversación nueva.`
      : `La caché caduca en ${TTL_MIN - idle} min: escribe algo antes o el próximo mensaje releerá ~${thousands(size)} tokens.`

    let icon: any = null

    if (e.surface === 'desktop' || e.surface === 'mobile') {
      const { Svg } = $.ui.resolve(e)
      icon = <Svg source={isCold ? COLD : SAND} alt="" width={30} height={30} isInteractive />
    }

    return (
      <Box alignItems="center" borderStyle="round" borderColor={isCold ? 'error' : 'warning'} paddingX={1}>
        {icon}
        <Text color={isCold ? 'error' : 'warning'}>{text} </Text>
        <Button key="hide" label="Entendido" onPress={() => update($, isHidden, () => true)} />
      </Box>
    )
  })
}
