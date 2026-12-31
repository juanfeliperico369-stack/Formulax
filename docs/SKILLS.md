# Skills: cómo instalarlas en cada IA
Están en `.claude/skills/<nombre>/SKILL.md`, con copia idéntica en `.agents/skills/`.

| Skill | Para qué |
|---|---|
| `formula-x-desarrollo` | Trabajar en este juego. Propia |
| `metodo-del-autor` | Cómo trabaja el autor en todos sus proyectos |
| `motor-city-diseno-ui` | Interfaz sin clichés |
| `motor-city-qa-playwright` | Pruebas en el navegador del celular |
| `motor-city-web-moderna` | HTML, CSS y JS compatibles |

| IA | Cómo |
|---|---|
| Claude Code | Las lee solo. Para todos tus proyectos: `cp -r .claude/skills/* ~/.claude/skills/` |
| Codex | Lee `AGENTS.md` y `.agents/skills/`. Para todos: `cp -r .agents/skills/* ~/.codex/skills/` |
| Gemini CLI y Antigravity | Leen `GEMINI.md` y `.agents/skills/`. Para todos: `cp -r .agents/skills/* ~/.gemini/skills/` |
| Cursor | Lee `AGENTS.md`. Si quieres las skills como reglas, copia cada `SKILL.md` a `.cursor/rules/<nombre>.mdc` |
| Otra | Pega el `SKILL.md` al empezar |

Se edita en `.claude/skills/` y se copia: `cp -r .claude/skills/. .agents/skills/`.
