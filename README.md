# ProyectQA

Pruebas automatizadas de mi [Portafolio](https://gonifeck-dev.github.io/): un escritorio web con ventanas que se mueven, se redimensionan y se minimizan.  
**Selenium + Cucumber** y **Playwright + Cucumber**, en TypeScript, con los mismos escenarios;   
k6 planificado para después.

## Resultado

**26 escenarios en cada herramienta: 24 pasan y 2 fallas conocidas** (#1 y #6) (ejecución del 2026-12-21).

- Reportes de Cucumber de [Selenium](https://gonifeck-dev.github.io/ProyectQA/selenium.html) y de [Playwright](https://gonifeck-dev.github.io/ProyectQA/playwright.html): cada paso, su duración y, en la falla, captura de pantalla y log de consola.
- [Página de reportes](https://gonifeck-dev.github.io/ProyectQA/)
- Para correrlas tú: haz fork del repo y en **Actions → Pruebas** presiona **Run workflow**. Los reportes quedan como artifacts del run.

## Falencias encontradas

Reportadas como issues en el repo del Portafolio, con [plantilla](.github/ISSUE_TEMPLATE/falencia.md): pasos, resultado esperado y obtenido, severidad y evidencia.

| N | Issue | Tipo | Severidad | Cómo se encontró | Estado |
|--- |---|---|---|---|---|
| [1](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/1)| Al cambiar de inglés a español, la ventana no crece y el contenido queda con scroll | bug | media | Selenium ([escenario](selenium/features/barra-de-tareas.feature#L39)) | abierto |
| [2](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/2)| El tema no cambia en vivo cuando el equipo pasa de oscuro a claro | bug | baja | Selenium + CDP, comprobación puntual | abierto |
| [3](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/3)| Selector de tema día/noche en el menú Inicio | mejora | — | Revisión del requisito de tema | abierto |
| [4](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/4)| Agregar `data-testid` a ventana, barra de título, botones, grip y botón de idioma | mejora | — | Al escribir las pruebas: los selectores dependen de clases CSS | abierto |
| [5](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/5)| La ventana cambia de tamaño al cargar las fuentes: mostrar una pantalla de inicio mientras cargan | mejora | — | Investigando una falla intermitente en CI ([escenario](selenium/features/inicio.feature#L7)) | cerrado: pantalla de arranque |
| [6](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/6)| Falta el favicon: ícono genérico en la pestaña y error 404 en la consola | bug | baja | Smoke test ([escenario](selenium/features/inicio.feature#L15)) | abierto |

La severidad mide el impacto en el usuario, no la urgencia: #1 es media porque el propósito del Portafolio es visual; #2 es baja porque casi nadie cambia el tema del sistema mientras navega. #5 es una mejora con prioridad alta y complejidad baja: es lo primero que ve quien entra. Ya está cerrado. #6 es baja: no impide usar nada; es presentación.

## Pruebas realizadas

Cada enlace lleva al escenario en su archivo `.feature`.

**[Botones](selenium/features/botones.feature)**
- [Cerrar la ventana con X](selenium/features/botones.feature#L8)
- [Minimizar deja la ventana en la barra de tareas](selenium/features/botones.feature#L12)
- [Maximizar y restaurar](selenium/features/botones.feature#L16)
- [Abrir una ventana minimizada la devuelve a donde estaba](selenium/features/botones.feature#L23)
- [Cerrar la ventana y volver a abrirla desde su ícono](selenium/features/botones.feature#L31) (smoke)

**[Mover](selenium/features/mover.feature)**
- [Arrastrar la ventana por la barra de título](selenium/features/mover.feature#L10) (smoke)
- [La ventana no se pierde al arrastrarla al borde derecho, inferior o superior](selenium/features/mover.feature#L15) (3 casos)
- [La ventana no se pierde al arrastrarla al borde izquierdo](selenium/features/mover.feature#L27)
- [Recargar mantiene la posición](selenium/features/mover.feature#L33)
- [Una posición y un tamaño absurdos guardados se acomodan](selenium/features/mover.feature#L39)
- [Un escritorio guardado dañado se ignora](selenium/features/mover.feature#L47)

**[Redimensionado](selenium/features/redimensionado.feature)**
- [Agrandar desde la esquina](selenium/features/redimensionado.feature#L10)
- [La ventana no baja del mínimo legible](selenium/features/redimensionado.feature#L15)
- [La ventana nunca es más grande que el escritorio](selenium/features/redimensionado.feature#L19)
- [A 767 px el Portafolio pasa a modo teléfono y la ventana no se mueve](selenium/features/redimensionado.feature#L27)
- [A 768 px el Portafolio sigue en modo escritorio](selenium/features/redimensionado.feature#L38)

**[Barra de tareas](selenium/features/barra-de-tareas.feature)**
- [El botón de tarea minimiza y restaura la ventana](selenium/features/barra-de-tareas.feature#L9)
- [Cambiar de español a inglés no deja contenido fuera de la vista](selenium/features/barra-de-tareas.feature#L16) (640 y 500 px)
- [Cambiar de inglés a español no deja contenido fuera de la vista](selenium/features/barra-de-tareas.feature#L27) (640 px pasa; [500 px falla](selenium/features/barra-de-tareas.feature#L39), `@known-issue` → [#1](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/1))
- [Cambiar el idioma cambia el título de la ventana](selenium/features/barra-de-tareas.feature#L45) (smoke)

**[Inicio](selenium/features/inicio.feature)**
- [La ventana no cambia de tamaño cuando terminan de cargar las fuentes](selenium/features/inicio.feature#L7) (regresión del [#5](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/5), pasa)
- [El Portafolio carga sin errores](selenium/features/inicio.feature#L16) (smoke; falla, `@known-issue` → [#6](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/6))

## Smoke y regresión

- **Smoke** (`@smoke`, 4 escenarios, ~5 s en Playwright): el camino que haría cualquier visitante. Carga sin errores, cerrar y reabrir desde el ícono, arrastrar, cambiar el idioma. Corre solo en cada PR.
- **Regresión**: la suite completa. Corre con **Run workflow** y antes de cada merge.
- **Trazabilidad**: cada escenario nacido de un issue lleva `@issue-N`, y el que falla por un issue abierto, `@known-issue`. En los PR el filtro es `@smoke and not @known-issue`: una falla ya reportada no bloquea un PR, pero sigue visible en la suite completa.

```sh
npm test -- --tags "@smoke and not @known-issue"        # Selenium, como en un PR
npm test -- --grep @smoke --grep-invert @known-issue    # Playwright, como en un PR
npx cucumber-js --tags @issue-5                         # la regresión de un issue
```

## Decisiones

- **Un repo, una carpeta independiente por herramienta.** Tres repos repetirían lo mismo y una rama por herramienta escondería proyectos. Cada carpeta tiene su propia configuración y dependencias.
- **Dónde corre cada prueba.** Las de UI van contra el Portafolio publicado: es tráfico normal. k6 irá contra [QuickPizza](https://github.com/grafana/quickpizza), porque una prueba de carga contra GitHub Pages sería abuso.
- **El resultado esperado sale del requisito, no del código.** Ejemplo: que queden 80 px visibles de una ventana arrastrada al borde es una decisión de diseño, y así se prueba.
- **Probar la prueba.** Cada escenario se revisó para que falle si la funcionalidad no hace nada: el paso "cambió respecto de lo anotado" antes de verificar límites, el mínimo exacto (280×180) en vez de "al menos", y en el cambio de idioma una búsqueda binaria que deja la ventana en la altura justa sin scroll antes de cambiar.
- **Esperas por condición, nunca por tiempo.** La persistencia se espera hasta ver la posición en `localStorage` (se guarda tras 400 ms), no con `sleep`. Las posiciones se miden con `getBoundingClientRect` con tolerancia de ±2 px.
- **Las fallas conocidas quedan a la vista.** El escenario que falla se etiqueta `@known-issue` y enlaza a su issue, en vez de borrarlo o hacerlo pasar. En Actions también se ejecuta, así que el run queda en rojo hasta que se arregle el #1.
- **Falencias como issues en el repo del producto**, con plantilla y severidad, como se haría en Jira.
- **Gherkin en español** y **versiones exactas** con `package-lock.json`, para que cualquiera obtenga el mismo resultado.

## Integración continua (GitHub Actions)

El workflow [Pruebas](.github/workflows/pruebas.yml) corre las suites de Selenium y de Playwright en paralelo, en runners Ubuntu con Chrome headless, y sube cada reporte de Cucumber como artifact (`reporte-selenium`, `reporte-playwright`). Se lanza a mano desde **Actions → Pruebas → Run workflow**; para correrlo en tu cuenta, haz fork del repo.

Con **Run workflow** corre la suite completa; resultado esperado en cada job: **rojo, con 26 escenarios: 24 pasan y 2 fallan** (los `@known-issue` del [#1](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/1) y del [#6](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/6)). En cada **PR** corre solo el smoke sin fallas conocidas, y debe quedar en verde.

### Problema encontrado: las pruebas dependían del idioma del equipo

- **Síntoma:** en el [primer run](https://github.com/Gonifeck-Dev/ProyectQA/actions/runs/50866462927) fallaron los 22 escenarios en el primer paso: `No hay ventana con título "Símbolo de MS-DOS"`. En local pasaban 21.
- **Causa:** el Portafolio elige el idioma con `navigator.languages`. En Linux, Chrome ignora `--lang` y toma el idioma de la variable `LANG` del sistema: en mi equipo `es_CL.UTF-8`, en el runner `C.UTF-8` (inglés). El Portafolio abría en inglés y la ventana se llamaba "MS-DOS Prompt".
- **Cómo se confirmó:** se reprodujo en local con `LANG=C.UTF-8`: el mismo error.
- **Solución:** fijar la preferencia de Chrome `intl.accept_languages` en el navegador de las pruebas ([commit 1fff5ba](https://github.com/Gonifeck-Dev/ProyectQA/commit/1fff5ba)). Con `LANG=C.UTF-8` y en el [run siguiente](https://github.com/Gonifeck-Dev/ProyectQA/actions/runs/50867683504): 21 pasan y 1 falla (#1).
- **Lección:** una prueba que pasa solo en una máquina depende de algo que no controla. Correr en CI sirve justamente para descubrir esas dependencias ocultas del entorno.

### Problema encontrado: fallas intermitentes en Selenium

- **Síntoma:** con el mismo código, un [run](https://github.com/Gonifeck-Dev/ProyectQA/actions/runs/50873704497) dio 3 fallas y el [siguiente](https://github.com/Gonifeck-Dev/ProyectQA/actions/runs/50882748967) 1. Las dos de más: `alto: esperaba 464.86, obtuvo 416.86` al restaurar desde la barra de tareas, y `ancho 947 > escritorio 874` tras achicar el navegador.
- **Causa 1, las fuentes:** la ventana aparece con la fuente de reemplazo (494.72 px de alto) y se achica a 416.86 px cuando cargan las fuentes web. La prueba anotaba el alto a mitad de esa carga. Se confirmó midiendo con las fuentes retrasadas y bloqueadas.
- **Causa 2, una carrera:** el Portafolio ajusta la ventana al escritorio en el render siguiente al cambio de tamaño; la prueba medía antes.
- **Solución:** antes de medir, las pruebas esperan `document.fonts.ready`; la comprobación de que la ventana cabe reintenta hasta que se cumple.
- **Falencia nueva:** el salto de 78 px se ve al entrar, así que se reportó como [#5](https://github.com/Gonifeck-Dev/gonifeck-dev.github.io/issues/5) y tiene su propio escenario. Se corrigió con una pantalla de arranque que espera las fuentes, y el escenario quedó como regresión.
- **Lección:** esperar a que el elemento sea visible no basta: hay que esperar a que deje de cambiar lo que se va a medir.

## Selenium vs Playwright

Los mismos 5 `.feature` ([Selenium](selenium/features), [Playwright](playwright/features)) contra el mismo Chrome. Ambas suites dan el mismo resultado: 24 pasan y fallan el #1 (`contenido 437 px en 397 px visibles`) y el #6 (404 del favicon en la consola). El escenario del #5 falló en ambas con `alto: esperaba 494.72, obtuvo 416.86` hasta que se corrigió.

| | Selenium 4.55 | Playwright 1.66 + playwright-bdd |
|---|---|---|
| Tiempo de la suite (local; el arranque del Portafolio dura ≥ 2 s por escenario) | ~87 s | ~33 s (en paralelo) |
| Esperar a la app | esperas explícitas escritas a mano (`driver.wait`) | aserciones que reintentan solas (`expect`, `expect.poll`) |
| Viewport y modo móvil | Chrome DevTools Protocol (`Emulation.setDeviceMetricsOverride`) | `page.setViewportSize` |
| Idioma del navegador | en Linux ignora `--lang`; hubo que fijar `intl.accept_languages` | `locale` en la configuración, sin depender del sistema |
| Headless y `(pointer: fine)` | `false`: hubo que forzarlo con `--blink-settings` | `true` sin configurar nada |
| Tamaño de pantalla | `--window-size` incluye la interfaz del navegador (el viewport quedaba en 1280×657): se fija con CDP | `viewport` exacto |
| Captura en falla | hook `After` escrito a mano | `screenshot: "only-on-failure"` |
| Simular red lenta | toda la red, con CDP (`Network.emulateNetworkConditions`) | solo las fuentes, con `page.route` |

Lo que encontró el port:

- **Una carrera que la lentitud de Selenium escondía.** Al achicar el navegador, el Portafolio ajusta la ventana en el render siguiente. En local, cada comando de Selenium tarda lo suficiente para que eso ya haya ocurrido; Playwright medía antes y el escenario "nunca es más grande que el escritorio" fallaba (en CI, Selenium también falló a veces). No es un bug del Portafolio: se corrigió en ambas suites con una aserción que reintenta hasta que la ventana cabe.
- **`toBeHidden()` también pasa si el elemento no existe.** En "oculta pero sigue en la página" se exige además `toHaveCount(1)`, para no aceptar una ventana cerrada como minimizada.
- **El viewport de Selenium no era el configurado.** `--window-size=1280,800` mide la ventana del navegador, no la página: el viewport quedaba en 1280×657. Se destapó cuando el arreglo del #5 cambió dónde aparece la ventana y le quitó espacio para crecer; ahora se fija con CDP, igual que en Playwright.
- **`page.goto("/")` descarta la ruta de `BASE_URL`** y vuelve a la raíz del dominio. Se detectó forzando una falla que no falló; se usa la URL completa.

