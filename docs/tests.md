# Tests del back

Usan el runner incluido en Node (`node:test`), sin dependencias adicionales.

## Cómo correrlos

Con la base prendida (paso 2 de la [instalación](instalacion.md)), desde la carpeta del repositorio de back:

```bash
pnpm test
```

No hace falta levantar el back ni tener un `.env`: la configuración está en `.env.test`. Las respuestas de Deezer se simulan.

## Qué prueban

| Archivo | Tipo | Qué prueba |
|---|---|---|
| `src/deezer/deezer.client.test.ts` | Unitario | El cliente de Deezer: junta todas las páginas de un álbum y traduce los errores. |
| `src/interaction/interaction.dto.test.ts` | Unitario | La validación de una reseña: puntajes de 0,5 a 5, de a media estrella, y texto de hasta 1000 caracteres. |
| `src/interaction/interaction.integration.test.ts` | Integración | Con pedidos HTTP a la API y una base MySQL real: <ul><li>el CUU de puntuar y reseñar: alta, edición, promedio y pedidos rechazados;</li><li>la eliminación de la cuenta: borra seguimientos, favoritos y reseñas, y recalcula los contadores del otro usuario y de la canción;</li><li>los pedidos simultáneos: dos reseñas del mismo usuario dejan una sola, y seguir o marcar un favorito dos veces a la vez no los duplica.</li></ul> |

El test de integración crea una base temporal, `dsw_test`, y la borra al terminar. La base de desarrollo no se toca.
