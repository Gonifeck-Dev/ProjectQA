import {Then, When} from "@cucumber/cucumber"
import {By, Origin, type WebElement} from "selenium-webdriver"
import assert from "node:assert/strict"
import {config} from "../../config.ts"
import {assertClose, dragBy, dragTo, findWindow, rectOf, setViewport, viewportSize} from "../support/windows.ts"
import type {PortfolioWorld} from "../support/world.ts"

/** Grip de la esquina inferior derecha: vive en el contenedor de react-rnd, no dentro de `.window`. */
async function gripOf(appWindow: WebElement): Promise<WebElement> {
    return appWindow.findElement(By.xpath("./ancestor::div[contains(@class, 'react-draggable')][1]//*[contains(@class, 'window-grip')]"))
}

When("agrando la ventana {string} {int} px de ancho y {int} px de alto desde la esquina", async function (this: PortfolioWorld, title: string, dx: number, dy: number) {
    await dragBy(this.driver, await gripOf(await findWindow(this.driver, title)), dx, dy)
})

When("achico la ventana {string} todo lo posible desde la esquina", async function (this: PortfolioWorld, title: string) {
    const appWindow = await findWindow(this.driver, title)
    const rect = await rectOf(this.driver, appWindow)
    await dragTo(this.driver, await gripOf(appWindow), 0, 0, Math.round(rect.x + 10), Math.round(rect.y + 10))
})

When("agrando la ventana {string} hasta la esquina de la pantalla", async function (this: PortfolioWorld, title: string) {
    const viewport = await viewportSize(this.driver)
    await dragTo(this.driver, await gripOf(await findWindow(this.driver, title)), 0, 0, viewport.width - 1, viewport.height - 1)
})

When("el navegador cambia a {int} por {int} px", async function (this: PortfolioWorld, width: number, height: number) {
    await setViewport(this.driver, width, height)
})

Then("la ventana {string} creció {int} px de ancho y {int} px de alto", async function (this: PortfolioWorld, title: string, dWidth: number, dHeight: number) {
    assert.ok(this.savedRect, "El escenario no anotó el tamaño antes de comprobarlo")
    const rect = await rectOf(this.driver, await findWindow(this.driver, title))
    assertClose(rect.width - this.savedRect.width, dWidth, "crecimiento de ancho")
    assertClose(rect.height - this.savedRect.height, dHeight, "crecimiento de alto")
})

Then("la ventana {string} queda en el mínimo de {int} px de ancho y {int} px de alto", async function (this: PortfolioWorld, title: string, minWidth: number, minHeight: number) {
    const rect = await rectOf(this.driver, await findWindow(this.driver, title))
    assertClose(rect.width, minWidth, "ancho")
    assertClose(rect.height, minHeight, "alto")
})

Then("el Portafolio está en modo {word}", async function (this: PortfolioWorld, mode: string) {
    assert.ok(mode === "teléfono" || mode === "escritorio", `Modo desconocido "${mode}": usa teléfono o escritorio`)
    const expectMobile = mode === "teléfono"
    await this.driver.wait(
        async () => await this.driver.executeScript("return document.documentElement.hasAttribute('data-mobile')") === expectMobile,
        config.timeoutMs, `El Portafolio no pasó a modo ${mode}`)
})

When("arrastro la esquina de la ventana {string} {int} px de ancho y {int} px de alto sin soltar", async function (this: PortfolioWorld, title: string, dx: number, dy: number) {
    // sin release(): se mide con el botón presionado. Cada escenario cierra su Chrome, así que no queda presionado para otro
    let actions = this.driver.actions().move({origin: await gripOf(await findWindow(this.driver, title))}).press()
    for (let step = 0; step < 5; step++) actions = actions.move({origin: Origin.POINTER, x: Math.round(dx / 5), y: Math.round(dy / 5), duration: 20})
    await actions.perform()
    // espera un cuadro: el Portafolio dibuja el nuevo tamaño en el siguiente render
    await this.driver.executeAsyncScript("requestAnimationFrame(() => arguments[arguments.length - 1]())")
})

When("arrastro el borde izquierdo de la ventana {string} {int} px hacia la izquierda sin soltar", async function (this: PortfolioWorld, title: string, distance: number) {
    const rect = await rectOf(this.driver, await findWindow(this.driver, title))
    // el borde de redimensionado de react-rnd cubre los primeros px de la ventana
    const startX = Math.round(rect.x + 2)
    const startY = Math.round(rect.y + rect.height / 2)
    let actions = this.driver.actions().move({origin: Origin.VIEWPORT, x: startX, y: startY}).press()
    for (let step = 1; step <= 5; step++) actions = actions.move({origin: Origin.VIEWPORT, x: Math.round(startX - distance * step / 5), y: startY, duration: 20})
    await actions.perform()
    await this.driver.executeAsyncScript("requestAnimationFrame(() => arguments[arguments.length - 1]())")
})
