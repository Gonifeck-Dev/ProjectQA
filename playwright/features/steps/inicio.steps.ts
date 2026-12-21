import {expect} from "@playwright/test"
import {config} from "../../config.ts"
import {Given, When} from "./fixtures.ts"
import {rectOf, windowByTitle} from "./windows.ts"

/** Retraso de cada archivo de fuente, en ms. */
const FONT_DELAY_MS = 2_000

Given("que la red del navegador es lenta", async ({page}) => {
    // Playwright intercepta solo las fuentes: el resto de la página carga normal
    await page.route(/\.woff2?$/, async route => {
        await new Promise(resolve => setTimeout(resolve, FONT_DELAY_MS))
        await route.continue()
    })
})

When("abro el Portafolio y anoto el tamaño de la ventana {string} apenas aparece", async ({page, scenario}, title: string) => {
    await page.goto(config.baseUrl)
    const appWindow = windowByTitle(page, title)
    await expect(appWindow).toBeVisible()
    scenario.savedRect = await rectOf(appWindow)
})

When("terminan de cargar las fuentes", async ({page}) => {
    await page.evaluate(async () => { await document.fonts.ready })
})
