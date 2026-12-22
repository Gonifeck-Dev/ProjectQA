import {expect} from "@playwright/test"
import {Then, When} from "./fixtures.ts"
import {dragBy, dragTo, expectClose, gripOf, rectOf, viewportSize, windowByTitle} from "./windows.ts"

When("agrando la ventana {string} {int} px de ancho y {int} px de alto desde la esquina", async ({page}, title: string, dx: number, dy: number) => {
    await dragBy(page, gripOf(windowByTitle(page, title)), dx, dy)
})

When("achico la ventana {string} todo lo posible desde la esquina", async ({page}, title: string) => {
    const appWindow = windowByTitle(page, title)
    const rect = await rectOf(appWindow)
    await dragTo(page, gripOf(appWindow), 0, 0, rect.x + 10, rect.y + 10)
})

When("agrando la ventana {string} hasta la esquina de la pantalla", async ({page}, title: string) => {
    const viewport = await viewportSize(page)
    await dragTo(page, gripOf(windowByTitle(page, title)), 0, 0, viewport.width - 1, viewport.height - 1)
})

When("el navegador cambia a {int} por {int} px", async ({page}, width: number, height: number) => {
    await page.setViewportSize({width, height})
    await expect.poll(async () => (await viewportSize(page)).width).toBe(width)
})

Then("la ventana {string} creció {int} px de ancho y {int} px de alto", async ({page, scenario}, title: string, dWidth: number, dHeight: number) => {
    expect(scenario.savedRect, "El escenario no anotó el tamaño antes de comprobarlo").toBeDefined()
    const rect = await rectOf(windowByTitle(page, title))
    expectClose(rect.width - scenario.savedRect!.width, dWidth, "crecimiento de ancho")
    expectClose(rect.height - scenario.savedRect!.height, dHeight, "crecimiento de alto")
})

Then("la ventana {string} queda en el mínimo de {int} px de ancho y {int} px de alto", async ({page}, title: string, minWidth: number, minHeight: number) => {
    const rect = await rectOf(windowByTitle(page, title))
    expectClose(rect.width, minWidth, "ancho")
    expectClose(rect.height, minHeight, "alto")
})

Then("el Portafolio está en modo {word}", async ({page}, mode: string) => {
    expect(["teléfono", "escritorio"], `Modo desconocido "${mode}": usa teléfono o escritorio`).toContain(mode)
    const html = page.locator("html")
    if (mode === "teléfono") await expect(html, `El Portafolio no pasó a modo ${mode}`).toHaveAttribute("data-mobile")
    else await expect(html, `El Portafolio no pasó a modo ${mode}`).not.toHaveAttribute("data-mobile")
})

When("arrastro la esquina de la ventana {string} {int} px de ancho y {int} px de alto sin soltar", async ({page}, title: string, dx: number, dy: number) => {
    // sin mouse.up(): se mide con el botón presionado. Cada escenario usa su propia página, así que no queda presionado para otro
    const grip = await rectOf(gripOf(windowByTitle(page, title)))
    const startX = Math.round(grip.x + grip.width / 2)
    const startY = Math.round(grip.y + grip.height / 2)
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + dx, startY + dy, {steps: 5})
    // espera un cuadro: el Portafolio dibuja el nuevo tamaño en el siguiente render
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve(null))))
})

When("arrastro el borde izquierdo de la ventana {string} {int} px hacia la izquierda sin soltar", async ({page}, title: string, distance: number) => {
    const rect = await rectOf(windowByTitle(page, title))
    // el borde de redimensionado de react-rnd cubre los primeros px de la ventana
    const startX = Math.round(rect.x + 2)
    const startY = Math.round(rect.y + rect.height / 2)
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX - distance, startY, {steps: 5})
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve(null))))
})
