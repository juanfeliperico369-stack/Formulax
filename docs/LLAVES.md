# Punto de Fuga · llaves, claves y secretos
**Aquí solo están los nombres y los lugares. Nunca escribas un valor en este archivo ni en ningún otro del repositorio.**

## Dónde va cada cosa
| Qué | Dónde se guarda | Para qué | Estado |
|---|---|---|---|
| `FX_KS_B64` | GitHub › Settings › Secrets and variables › Actions | El almacén de firma de Android, en base64 | Del autor |
| `FX_KS_PASS` | Lo mismo | La clave del almacén | Del autor |
| `FX_KS_ALIAS` | Lo mismo | El nombre de la llave | Del autor |
| El archivo del almacén | Un gestor de contraseñas y una memoria USB guardada | **Si se pierde, no se puede actualizar la app** | Del autor |
| Cuentas de Google Play, Apple, Steam, Epic | Gestor de contraseñas, con doble verificación | Publicar | Del autor |
| Identificadores de anuncios y del producto «todo» | Consola de cada tienda. Son públicos y van en el código nativo | Anuncios y compra | No completado |
| Dirección de donaciones | `src/config.js`, campo `donar`. Es pública | Donar | Del autor |

Sin los secretos, la publicación usa una **firma de prueba**. Sirve para probar, no para una tienda.

## Crear la llave (una sola vez, en tu computador)
```
keytool -genkeypair -v -keystore formulax.keystore -alias formulax -keyalg RSA -keysize 4096 -validity 10000
base64 -w0 formulax.keystore
```
El segundo comando da el texto que se pega en `FX_KS_B64`. En Mac es `base64 -i formulax.keystore`.

## Si una llave se filtra
1. Se cambia ese mismo día. Borrar el archivo no basta: la historia lo recuerda.
2. Con la firma de Google Play activa, se pide el cambio de la llave de subida.
3. Se anota en la bitácora qué pasó, sin el valor.

## Cómo se conectan anuncios y compras
El juego llama a `FXNativo.pedir('anuncio' | 'todo' | 'restaurar', n)` y espera `fxRespuesta(n, 'si' | 'no')`. Hoy la app de Android abre enlaces y comparte el video de la repetición (`FXNativo.video`). La versión de tienda debe responder a `pedir`. El juego no cambia.
