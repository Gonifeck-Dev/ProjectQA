import {Given, Then, When} from "@cucumber/cucumber"
import assert from "node:assert/strict"
import {By, logging} from "selenium-webdriver"
import {config} from "../../config.ts"
import {assertClose, DESKTOP_STORAGE_KEY, desktopRect, findWindow, rectOf, waitForWindow} from "../support/windows.ts"
import type {PortfolioWorld} from "../support/world.ts"

/** Ventana que el Portafolio abre al cargar, con su título en español. */
const START_WINDOW = "Símbolo de MS-DOS"

Given("que abro el Portafolio", async function (this: PortfolioWorld) {
    await this.driver.get(config.baseUrl)
    await waitForWindow(this.driver, START_WINDOW)
})

Given("que el escritorio guardado es:", async function (this: PortfolioWorld, savedDesktop: string) {
    await this.driver.get(config.baseUrl)
    await this.driver.executeScript("localStorage.setItem(arguments[0], arguments[1])", DESKTOP_STORAGE_KEY, savedDesktop)
    await this.driver.navigate().refresh()
    await waitForWindow(this.driver, START_WINDOW)
})

When("anoto la posición y el tamaño de la ventana {string}", async function (this: PortfolioWorld, title: string) {
    this.savedRect = await rectOf(this.driver, await findWindow(this.driver, title))
})

Then("la ventana {string} se ve en la posición y el tamaño anotados", async function (this: PortfolioWorld, title: string) {
    assert.ok(this.savedRect, "El escenario no anotó la posición antes de comprobarla")
    const appWindow = await findWindow(this.driver, title)
    assert.ok(await appWindow.isDisplayed(), `La ventana "${title}" no se ve`)
    const rect = await rectOf(this.driver, appWindow)
    assertClose(rect.x, this.savedRect.x, "x")
    assertClose(rect.y, this.savedRect.y, "y")
    assertClose(rect.width, this.savedRect.width, "ancho")
    assertClose(rect.height, this.savedRect.height, "alto")
})

Then("la ventana {string} cambió de posición o de tamaño respecto de lo anotado", async function (this: PortfolioWorld, title: string) {
    assert.ok(this.savedRect, "El escenario no anotó la posición antes de comprobarla")
    const rect = await rectOf(this.driver, await findWindow(this.driver, title))
    const saved = this.savedRect
    const changed = (["x", "y", "width", "height"] as const).some(key => Math.abs(rect[key] - saved[key]) > config.tolerancePx)
    assert.ok(changed, `La ventana "${title}" sigue igual: la acción no tuvo efecto y la prueba no comprobaría nada`)
})

Then("la ventana {string} está oculta pero sigue en la página", async function (this: PortfolioWorld, title: string) {
    const appWindow = await findWindow(this.driver, title)
    assert.equal(await appWindow.isDisplayed(), false, `La ventana "${title}" sigue visible`)
})

Then("la ventana {string} cabe en el escritorio", async function (this: PortfolioWorld, title: string) {
    const appWindow = await findWindow(this.driver, title)
    let excess = 0
    // reintenta: tras cambiar el tamaño del navegador, el Portafolio ajusta la ventana en el siguiente render
    await this.driver.wait(async () => {
        const rect = await rectOf(this.driver, appWindow)
        const desktop = await desktopRect(this.driver)
        excess = Math.max(rect.width - desktop.width, rect.height - desktop.height)
        return excess <= config.tolerancePx
    }, config.timeoutMs).catch(() => assert.fail(`La ventana "${title}" sigue ${excess} px más grande que el escritorio`))
})

Then("quedan al menos {int} px visibles de la ventana {string}", async function (this: PortfolioWorld, minVisible: number, title: string) {
    const rect = await rectOf(this.driver, await findWindow(this.driver, title))
    const desktop = await desktopRect(this.driver)
    const visibleWidth = Math.min(rect.x + rect.width, desktop.x + desktop.width) - Math.max(rect.x, desktop.x)
    const visibleHeight = Math.min(rect.y + rect.height, desktop.y + desktop.height) - Math.max(rect.y, desktop.y)
    assert.ok(visibleWidth >= minVisible - config.tolerancePx, `solo ${visibleWidth} px visibles de ancho`)
    assert.ok(visibleHeight >= minVisible - config.tolerancePx, `solo ${visibleHeight} px visibles de alto`)
})

Then("quedan visibles los botones más {int} px de la ventana {string}", async function (this: PortfolioWorld, minVisible: number, title: string) {
    const appWindow = await findWindow(this.driver, title)
    const rect = await rectOf(this.driver, appWindow)
    const controls = await rectOf(this.driver, await appWindow.findElement(By.css(".window-controls")))
    const desktop = await desktopRect(this.driver)
    const visibleWidth = Math.min(rect.x + rect.width, desktop.x + desktop.width) - Math.max(rect.x, desktop.x)
    const required = controls.width + minVisible
    assert.ok(visibleWidth >= required - config.tolerancePx, `solo ${visibleWidth} px visibles de ancho; se exigen ${required} (botones ${controls.width} + ${minVisible})`)
})

Then("se ve la ventana {string}", async function (this: PortfolioWorld, title: string) {
    await waitForWindow(this.driver, title)
})

Then("la consola del navegador no tiene errores", async function (this: PortfolioWorld) {
    const errors = (await this.driver.manage().logs().get(logging.Type.BROWSER)).filter(entry => entry.level.value >= logging.Level.SEVERE.value)
    assert.deepEqual(errors.map(entry => entry.message), [], "La consola tiene errores")
})
