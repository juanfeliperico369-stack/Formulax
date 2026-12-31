# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Punto de Fuga
> El protocolo del autor vale para toda IA: `PROTOCOLO-AUTOR.md`.

Lee en este orden:
1. `docs/RELEVO.md`: el prompt maestro, dónde vamos y lo que sigue;
2. `docs/PLAN-VIVO.md`: cada pedido con su estado;
3. `docs/BIBLIA.md`: el juego y sus reglas;
4. la skill `formula-x-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`): el mapa del código. Cómo instalarla: `docs/SKILLS.md`.

- **Comprobar (1 segundo):** `npm run revisar`. Las pruebas largas, solo cuando el autor las pida.
- **Si tocas física, rivales o ciudad:** `node herramientas/simular.mjs [desde] [hasta]`.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`, ni llaves, ni datos personales, ni marcas ajenas.
- **Al terminar:** estados en el plan, una línea en `docs/BITACORA.md` y el relevo al día.
