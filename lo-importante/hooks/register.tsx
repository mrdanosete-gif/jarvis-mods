import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'
import { ICON } from './icon'

const note = atom({ plugin: 'lo-importante', key: 'note' } as const, null)

// Solo respuestas largas: las cortas ya se leen enteras.
const LONG = 700

const SYSTEM = [
  'Lees la respuesta de un asistente a una persona que a veces no lee los textos largos enteros.',
  'Saca como máximo 2 cosas que esa persona NO debe pasar por alto: algo que le toca hacer, una pregunta que espera respuesta, una fecha, un coste o un riesgo.',
  'Escribe una sola línea en español, de menos de 160 caracteres, separando las cosas con " · ".',
  'Si no hay nada importante que no sea obvio, responde exactamente: NADA',
].join(' ')

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    await update($, note, () => null)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && e.reason === 'answer' && e.answer.length >= LONG) {
      const answer = e.answer.slice(0, 12000)
      void $.model
        .complete({ model: 'haiku', maxTokens: 120, system: SYSTEM, prompt: answer })
        .then(r => {
          if (!r.isAnswered) {
            return
          }
          const line = r.text.trim().split('\n')[0] ?? ''

          if (line !== '' && !/^NADA\b/i.test(line)) {
            return update($, note, () => line.slice(0, 220))
          }
        })
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const line = await read($, note)

    if (line === null) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    let icon: any = null

    if (e.surface === 'desktop' || e.surface === 'mobile') {
      const { Svg } = $.ui.resolve(e)
      icon = <Svg source={ICON} alt="" width={30} height={30} isInteractive />
    }

    return (
      <Box alignItems="center" borderStyle="round" borderColor="warning" paddingX={1}>
        {icon}
        <Text color="warning" bold> Ojo: </Text>
        <Text>{line} </Text>
        <Button key="seen" label="Visto" onPress={() => update($, note, () => null)} />
      </Box>
    )
  })
}
