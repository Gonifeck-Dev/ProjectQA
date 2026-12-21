// Valores de las pruebas de Playwright. Se cambian aquí, no en los steps.
export const config = {
    /** Sitio bajo prueba. BASE_URL=http://localhost:5173 prueba el Portafolio en desarrollo. */
    baseUrl: process.env.BASE_URL ?? "https://gonifeck-dev.github.io/",
    /** HEADLESS=false abre Chrome visible para mirar la prueba. */
    headless: process.env.HEADLESS !== "false",
    /** Tamaño de escritorio, sobre el corte móvil de 767 px. */
    windowSize: {width: 1280, height: 800},
    /** Idioma del navegador: el Portafolio lo usa si no hay uno guardado. */
    language: "es-CL",
    /** Espera máxima por un elemento, en ms. */
    timeoutMs: 10_000,
    /** Margen aceptado al comparar posiciones y tamaños, en px. */
    tolerancePx: 2,
}
