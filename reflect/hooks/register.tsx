import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'
import { ICON } from './icon'

import type { Pending } from '../types'

const pending = atom({ plugin: 'reflect', key: 'pending' } as const, null)
const saved = atom({ plugin: 'reflect', key: 'saved' } as const, null)

// Frases típicas de corrección en español (y alguna en inglés).
const CORRECTION =
  /(^|\s)(no,|no no|as[ií] no|eso no|no es as[ií]|te he dicho|ya te dije|est[aá] mal|no me gusta|prefiero|mejor que|deber[ií]as|nunca |siempre |no hagas|no quiero|desear[ií]a|this is wrong|i wish)/i

const HEADING = '## Reglas aprendidas (mod Reflect)'

async function distill($: any, said: string): Promise<string | null> {
  const r = await $.model.complete({
    model: 'haiku',
    maxTokens: 120,
    system:
      'Conviertes la corrección de un usuario a su asistente en UNA regla breve, en español, en imperativo, de una sola línea y sin comillas. Si el mensaje no es una corrección ni una preferencia duradera, responde exactamente: NADA',
    prompt: said,
  })

  if (!r.isAnswered) {
    return null
  }
  const text = (r.text.trim().split('\n')[0] ?? '').replace(/^[-*\s]+/, '')

  return text === '' || /^NADA\b/i.test(text) ? null : text
}

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    const said = e.text.trim()

    if (e.command === undefined && e.isMeta !== true && said.length >= 12 && CORRECTION.test(said)) {
      const one: Pending = { said: said.slice(0, 600), rule: null }
      await update($, pending, () => one)
      void distill($, one.said).then(rule =>
        update($, pending, cur => (cur !== null && cur.said === one.said ? (rule === null ? null : { ...cur, rule }) : cur)),
      )
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const p = await read($, pending)
    const done = await read($, saved)
    const { Box, Button, Text } = $.ui.resolve(e)
    let icon: any = null

    if (e.surface === 'desktop' || e.surface === 'mobile') {
      const { Svg } = $.ui.resolve(e)
      icon = <Svg source={ICON} alt="" width={30} height={30} isInteractive />
    }

    if (p === null || p.rule === null) {
      if (done !== null) {
        return (
          <Box alignItems="center" borderStyle="round" borderColor="success" paddingX={1}>
            {icon}
            <Text color="success">Regla guardada en CLAUDE.md: {done} </Text>
            <Button key="ok" label="Vale" onPress={() => update($, saved, () => null)} />
          </Box>
        )
      }

      return next(e)
    }
    const rule = p.rule

    return (
      <Box alignItems="center" borderStyle="round" borderColor="warning" paddingX={1}>
        {icon}
        <Text bold>¿Guardo esto como regla fija? «{rule}» </Text>
        <Button
          key="save"
          label="Guardar"
          variant="primary"
          onPress={async () => {
            const file = `${await $.session.cwd()}/CLAUDE.md`
            const before = (await $.fs.exists(file)) ? await $.fs.read(file) : ''
            const body = before.includes(HEADING)
              ? `${before.trimEnd()}\n- ${rule}\n`
              : `${before.trimEnd()}\n\n${HEADING}\n- ${rule}\n`
            await $.fs.write(file, body)
            await update($, pending, () => null)
            await update($, saved, () => rule)
          }}
        />
        <Button key="skip" label="No" onPress={() => update($, pending, () => null)} />
      </Box>
    )
  })
}
