# jarvis-mods

Cinco mods para Claude Code (terminal y app de escritorio), en español, con estilo JARVIS.

| Mod | Qué hace |
| --- | --- |
| `tema-jarvis` | Tema oscuro azul marino y cian, con un fondo holográfico animado: reactor arco que gira, partículas que suben y un barrido de escáner. Solo se ve en la app de escritorio y en el móvil. |
| `progreso` | Mientras Claude trabaja, un panel con un cangrejo pixel art que anda, un reloj tipo cuentakilómetros y un cometa de luz en la barra. Cada ayudante (subagente) tiene su cangrejo del color de su modelo (verde Haiku, cian Sonnet, oro Opus), con sus tokens, y salta cuando termina. |
| `reflect` | Cuando corriges a Claude ("no, así no", "prefiero…"), propone convertir la corrección en una regla y, si pulsas Guardar, la añade al `CLAUDE.md` de la carpeta. Usa Haiku para redactar la regla. |
| `lo-importante` | Tras una respuesta larga, Haiku resume en una línea lo que no debes pasar por alto: lo que te toca hacer, fechas, costes o riesgos. |
| `aviso-cache` | Avisa cuando la caché de la conversación está a punto de caducar (o ha caducado) y cuántos tokens releerá el próximo mensaje. |

`reflect` y `lo-importante` hacen una pequeña llamada a Haiku, que cuenta en tu uso de Claude. Los demás no gastan tokens.

## Instalar

En la terminal de Claude Code, en el prompt:

```
/plugin install progreso --marketplace mrdanosete-gif/jarvis-mods
```

Responde `y` para añadir el catálogo y elige el alcance (usuario). Cambia `progreso` por el mod que quieras: `tema-jarvis`, `reflect`, `lo-importante` o `aviso-cache`.

Desde una consola normal:

```
claude plugin install progreso --marketplace mrdanosete-gif/jarvis-mods
```

En la app de escritorio, donde `/plugin` no funciona: pulsa + junto a la caja del prompt, luego Plugins, Add marketplace con `mrdanosete-gif/jarvis-mods`, y después Add plugin.

## Licencia

MIT
