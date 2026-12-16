# Perfil de Andrus Díaz

El README usa archivos SVG locales. Cada bloque tiene una composición para escritorio y otra para móvil. Las animaciones se definen dentro del SVG y respetan la preferencia de movimiento reducido.

## Editar el perfil

Con Node.js 22, desde la raíz del repositorio, ejecuta `node scripts/render.mjs` tras modificar la trayectoria, las tecnologías, los proyectos o los enlaces. Revisa los textos alternativos y los destinos en [README.md](../README.md) cuando cambie el contenido.

- [hero.mjs](hero.mjs) dibuja el nombre y el retrato. [avatar.txt](avatar.txt) contiene una cuadrícula de 61 × 61 muestras del avatar público. Un punto representa el fondo y los dígitos hexadecimales de 1 a f indican el brillo.
- [render.mjs](render.mjs) contiene los datos de las secciones estáticas. Los [créditos de los iconos](icons.LICENSE.md) identifican sus fuentes.
- [svg.mjs](svg.mjs) define la paleta, los tamaños y las animaciones compartidas.

## Actividad de GitHub

[GitHub Actions](../.github/workflows/profile.yml) ejecuta `node scripts/render-activity.mjs` cada día a las 09:17 UTC y al cambiar el generador. Usa el token temporal del repositorio y solo guarda los cuatro SVG de actividad cuando cambian. Si falla la consulta se conserva la última versión publicada.

El gráfico suma las contribuciones de cada semana del calendario que devuelve GitHub. La racha actual sigue vigente si ayer hubo actividad y hoy aún no la hay. Los commits públicos se cuentan dentro del período del calendario. Los repositorios, las estrellas y la distribución de lenguajes por bytes corresponden a los repositorios públicos propios, sin forks, en la fecha de actualización.

Para comprobar el resultado localmente, el script admite una sesión autenticada de GitHub CLI. La actividad que ve el propietario puede diferir de la vista pública. Usa el resultado de la acción para la publicación.
