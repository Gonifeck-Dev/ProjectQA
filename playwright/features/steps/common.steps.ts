import {expect} from "@playwright/test"
import {config} from "../../config.ts"
import {Given, Then, When} from "./fixtures.ts"
import {DESKTOP_STORAGE_KEY, desktopRect, expectClose, rectOf, visibleSize, waitForWindow, windowByTitle} from "./windows.ts"

/** Ventana que el Portafolio abre al cargar, con su título en español. */
const START_WINDOW = "Símbolo de MS-DOS"

Given("que abro el Portafolio", async ({page}) => {
    await page.goto(config.baseUrl)
    await waitForWindow(page, START_WINDOW)
})

Given("que el escritorio guardado es:", async ({page}, savedDesktop: string) => {
    await page.goto(config.baseUrl)
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [DESKTOP_STORAGE_KEY, savedDesktop])
    await page.reload()
    await waitForWindow(page, START_WINDOW)
})

When("anoto la posición y el tamaño de la ventana {string}", async ({page, scenario}, title: string) => {
    scenario.savedRect = await rectOf(windowByTitle(page, title))
})

Then("la ventana {string} se ve en la posición y el tamaño anotados", async ({page, scenario}, title: string) => {
    const saved = scenario.savedRect
    expect(saved, "El escenario no anotó la posición antes de comprobarla").toBeDefined()
    const appWindow = windowByTitle(page, title)
    await expect(appWindow).toBeVisible()
    const rect = await rectOf(appWindow)
    expectClose(rect.x, saved!.x, "x")
    expectClose(rect.y, saved!.y, "y")
    expectClose(rect.width, saved!.width, "ancho")
    expectClose(rect.height, saved!.height, "alto")
})

Then("la ventana {string} cambió de posición o de tamaño respecto de lo anotado", async ({page, scenario}, title: string) => {
    const saved = scenario.savedRect
    expect(saved, "El escenario no anotó la posición antes de comprobarla").toBeDefined()
    const rect = await rectOf(windowByTitle(page, title))
    const changed = (["x", "y", "width", "height"] as const).some(key => Math.abs(rect[key] - saved![key]) > config.tolerancePx)
    expect(changed, `La ventana "${title}" sigue igual: la acción no tuvo efecto y la prueba no comprobaría nada`).toBe(true)
})

Then("la ventana {string} está oculta pero sigue en la página", async ({page}, title: string) => {
    const appWindow = windowByTitle(page, title)
    // toBeHidden también pasa si la ventana no existe: por eso se exige que siga en el DOM
    await expect(appWindow).toHaveCount(1)
    await expect(appWindow).toBeHidden()
})

Then("la ventana {string} cabe en el escritorio", async ({page}, title: string) => {
    // reintenta: tras cambiar el tamaño del navegador, el Portafolio ajusta la ventana en el siguiente render
    await expect.poll(async () => {
        const rect = await rectOf(windowByTitle(page, title))
        const desktop = await desktopRect(page)
        return Math.max(rect.width - desktop.width, rect.height - desktop.height)
    }, {message: `La ventana "${title}" sigue más grande que el escritorio (px de sobra)`}).toBeLessThanOrEqual(config.tolerancePx)
})

Then("quedan al menos {int} px visibles de la ventana {string}", async ({page}, minVisible: number, title: string) => {
    const visible = visibleSize(await rectOf(windowByTitle(page, title)), await desktopRect(page))
    expect(visible.width, `solo ${visible.width} px visibles de ancho`).toBeGreaterThanOrEqual(minVisible - config.tolerancePx)
    expect(visible.height, `solo ${visible.height} px visibles de alto`).toBeGreaterThanOrEqual(minVisible - config.tolerancePx)
})

Then("quedan visibles los botones más {int} px de la ventana {string}", async ({page}, minVisible: number, title: string) => {
    const appWindow = windowByTitle(page, title)
    const controls = await rectOf(appWindow.locator(".window-controls"))
    const visible = visibleSize(await rectOf(appWindow), await desktopRect(page))
    const required = controls.width + minVisible
    expect(visible.width, `solo ${visible.width} px visibles de ancho; se exigen ${required} (botones ${controls.width} + ${minVisible})`)
        .toBeGreaterThanOrEqual(required - config.tolerancePx)
})

Then("se ve la ventana {string}", async ({page}, title: string) => {
    await waitForWindow(page, title)
})

Then("la consola del navegador no tiene errores", async ({scenario}) => {
    expect(scenario.consoleErrors, "La consola tiene errores").toEqual([])
})
