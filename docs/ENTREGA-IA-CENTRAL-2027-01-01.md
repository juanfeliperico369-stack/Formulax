# Punto de Fuga · entrega a la IA central (1‑ene‑2027)
Todo lo que hizo esta sección, para que la IA central lo verifique y añada lo que falte. El autor pidió parar y cerrar las IAs de apoyo: **esta sección no sigue desarrollando.** No quedó código a medias; lo que falta está en § 6.

Reemplaza a `ENTREGA-IA-CENTRAL.md` (29‑dic), que es historia.

- **Repositorio:** `juanfeliperico369-stack/Formulax`
- **Rama:** `claude/cool-fermi-6681fn`
- **Código:** el de la rama y el de `main` (`19dc0a6`) son iguales. La rama solo va adelante en documentos, incluido este. **Están sin unir a `main`.**
- **Versión:** 1.0.0, publicada el 31‑dic‑2026 con permiso del autor (PR 1, 2 y 3).

## 1. Lo que está publicado
| Qué | Dónde |
|---|---|
| Página oficial en nueve idiomas | https://juanfeliperico369-stack.github.io/Formulax/ |
| El juego en la web | https://juanfeliperico369-stack.github.io/Formulax/jugar/ |
| Descargas: APK, Windows, Mac, Linux y HTML | https://github.com/juanfeliperico369-stack/Formulax/releases/tag/v1.0.0 |

`dist/` no se sube al repositorio. El documento único con todos los textos, el código y el juego se arma con `npm run docs` y queda en `dist/PuntoDeFuga-TODO.html`.

## 2. Lo que se hizo
| Commits | Qué entró |
|---|---|
| `fedd83f` a `2ef0c8b` | El juego base: 100 niveles, diez temporadas, dos finales, cuatro ciudades, sin fin, repetición en video, nueve idiomas, página, Android y escritorio |
| `ae2bf37` | Escudería y mesa de diseño |
| `e77be91` a `bd0b6cb` | Gráfica realista, diez personajes esculpidos, historia adulta, promotor de eventos y un solo mundo sin modos |
| `ee106d0` a `b367478` | 14 ligas, muro en 3D, la isla, lanchas y aviones, arrancones, 136 vehículos de 25 fábricas inventadas y 13 citas del mundo |
| `e2a4f79` a `8d92587` | Derrape solo en curvas, nombre Punto de Fuga, carros con medidas reales y optimización del dibujo |
| `176429a` y `8869da3` | Movimiento humano medido en películas de dominio público, y mundo híbrido |
| `80400ed` a `0173dc4` | Encargos, circuitos y persecuciones dentro de la ciudad, sin pantalla de carga |
| `64e887f` | Podio en 3D, derrape en pareja y creador: plano, fórmula y tuneo |
| `b1fb74b` y `cbdc1c2` | Mandos con las piezas de cada vehículo, y la torre de posiciones sin cruces en vertical |
| `72fae02` y `f2c85c1` | Arreglos de la publicación (§ 5) |

## 3. Dónde está cada cosa
| Qué | Documento |
|---|---|
| Prompt maestro y trampas del código | `RELEVO.md` |
| Resumen de todo el juego | `REPORTE.md` |
| Cada pedido del autor con su estado | `PLAN-VIVO.md`, `PLAN-FASES.md` |
| Mapa del código | `.claude/skills/formula-x-desarrollo/SKILL.md` |
| Reglas del juego | `BIBLIA.md`, `CREADOR.md`, `MANDOS.md`, `DATOS.md` |
| Negocio y salida | `NEGOCIO.md`, `SIMULACION.md`, `LANZAMIENTO.md`, `COMUNIDAD.md`, `MERCADO.md` |
| Llaves que hacen falta (no guarda ninguna) | `LLAVES.md` |
| Prompt de auditoría total | `PROMPT-AUDITORIA.md` |

## 4. Qué se comprobó y qué no
| Comprobado | Cómo |
|---|---|
| Archivos conectados, cuatro ediciones y nueve idiomas | `npm run revisar`, en verde |
| Los cien niveles se pueden pasar | Piloto automático de un dedo, 30‑dic |
| Mandos y podio | Navegador con toques simulados, en vertical y horizontal |
| Página pública, sus idiomas y descargas | Responden; el juego carga hasta la pantalla de inicio sin errores |
| Descargas completas | Coinciden con `SHA256SUMS.txt` |

**Sin comprobar:**
- Ningún celular real: ni velocidad, ni comodidad, ni sonido, ni inclinación, ni vibración.
- El APK instalado, y las versiones de Windows y Mac abiertas por una persona.
- Guardar video e imágenes en Android y iPhone.
- Las ocho traducciones, hechas por IA y sin leer por nativos.
- La dificultad y la diversión con personas; el derrape en pareja es lo más dudoso.
- El nombre del juego y los de las fábricas en registros de marcas.

Las cifras de negocio son una hipótesis: casi todos los supuestos son propios.

## 5. Lo que conviene saber de la publicación
- **GitHub Pages está en modo «GitHub Actions».** La página la entrega el trabajo `pagina`. El flujo también sube la rama `gh-pages`, que hoy nadie usa: se puede quitar.
- **Las descargas salen una vez por versión.** Para sacar otras se sube el número en `package.json`.
- **No unas cambios al flujo mientras una publicación corre.** La primera falló con un error 403 después de hacerlo, y la siguiente pasó. Es la causa probable, no comprobada.
- **El APK público lleva firma de prueba.** Al poner la definitiva habrá que desinstalarlo, y se puede perder la partida.

## 6. Lo que falta
| Qué | Quién | Estado |
|---|---|---|
| Unir a `main` los documentos de esta rama | IA central, con permiso del autor | No completado |
| Probar en celulares reales y corregir | Autor e IA central | No completado |
| Compra y anuncios reales en la app | IA central, cuando haya cuentas | En proceso |
| Capítulos de carrera de la historia en calles cerradas | IA central | No completado |
| Estación en la carretera y encuentro nocturno de carros | IA central | No completado |
| Gestos en los bustos 3D y boxes en el muro 3D | IA central | No completado |
| Más charlas encadenadas (hay trece) | IA central | En proceso |
| Editor de pistas | Por aprobar (`PROPUESTAS.md`) | No completado |
| Llave de Android, cuentas de tiendas, dirección de donaciones | Autor | No completado |
| Abogado para los nombres y nativos para las traducciones | Autor | No completado |
| Pasar lo privado a un repositorio privado (`ARCHIVO-PRIVADO.md`) | Autor | No completado |

**Otras ramas:** `claude/bold-keller-jmonhv` y `claude/upbeat-bell-dh083d` son de otras secciones. Solo traen skills de Space No Limits y God Of The Gods; esta sección no las tocó.

## 7. Cómo verificarlo
```
npm ci
npm run revisar                          # segundos
node herramientas/simular.mjs 1 25       # por tandas; los cien tardan menos de dos minutos en cuatro tandas a la vez
node herramientas/construir.mjs dist/escritorio --edicion descarga
npm run docs
```
Empieza por § 4, «Sin comprobar»: ahí están los riesgos.
