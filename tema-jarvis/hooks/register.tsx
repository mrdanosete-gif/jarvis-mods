import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// JARVIS: azul marino de laboratorio, cian de holograma, oro y rojo de la armadura.
const { theme, problems } = makeColors({
  label: 'JARVIS',
  only: 'dark',
  roles: { accent: '#1fb6e0', danger: '#e0453f', success: '#2fb57a', warning: '#e0ad1f', pro: '#8b6cf0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a1420',
        'surface-1': '#0f1c2b',
        'surface-2': '#132335',
        'surface-3': '#16283b',
        'text-primary': '#e6f4ff',
        'text-secondary': '#b5cde0',
        'text-muted': '#8fa9c0',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'holo', glass: { blur: 14, tint: '#0a1420', opacity: 0.72 } },
  style: {
    UserMessage: { backgroundColor: '#12304a', borderColor: '#1fb6e0', borderWidth: 1, radius: 16, color: '#e6f4ff' },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Laboratorio holográfico de JARVIS con el reactor arco girando" isInteractive />
  })
}
