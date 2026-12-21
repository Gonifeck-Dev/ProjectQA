import {Then, When} from "@cucumber/cucumber"
import {By, type WebElement} from "selenium-webdriver"
import assert from "node:assert/strict"
import {config} from "../../config.ts"
import {desktopRect, dragBy, findWindow, rectOf} from "../support/windows.ts"

/** Alto mínimo de la ventana en el Portafolio (WINDOW_MIN_HEIGHT de position.ts). */
const WINDOW_MIN_HEIGHT = 180
import type {PortfolioWorld} from "../support/world.ts"

type ContentSize = {scrollWidth: number, clientWidth: number, scrollHeight: number, clientHeight: number}

/** Medidas del área de contenido de la ventana (`.window-content`, la que muestra scroll). */
async function contentSize(driver: PortfolioWorld["driver"], appWindow: WebElement): Promise<ContentSize> {
    return driver.executeScript(
        "const c = arguments[0].querySelector('.window-content'); return {scrollWidth: c.scrollWidth, clientWidth: c.clientWidth, scrollHeight: c.scrollHeight, clientHeight: c.clientHeight}",
        appWindow)
}

When("hago clic en el botón {string} de la barra de tareas", async function (this: PortfolioWorld, label: string) {
    for (const button of await this.driver.findElements(By.css(".taskbar-task button"))) {
        if (await button.getText() !== label) continue
        await button.click()
        return
    }
    assert.fail(`No hay botón "${label}" en la barra de tareas`)
})

When("cambio el idioma desde la barra de tareas", async function (this: PortfolioWorld) {
    const languageButton = await this.driver.findElement(By.css(".taskbar-lang"))
    const labelBefore = await languageButton.getAttribute("aria-label")
    await languageButton.click()
    await this.driver.wait(async () => await languageButton.getAttribute("aria-label") !== labelBefore, config.timeoutMs, "El idioma no cambió")
})

When("ajusto la ventana {string} a {int} px de ancho y a la altura mínima sin scroll", async function (this: PortfolioWorld, title: string, width: number) {
    const appWindow = await findWindow(this.driver, title)
    const grip = await appWindow.findElement(By.xpath("./ancestor::div[contains(@class, 'react-draggable')][1]//*[contains(@class, 'window-grip')]"))
    // 0) la ventana sube al borde superior del escritorio: así tiene todo el alto disponible para crecer
    const placed = await rectOf(this.driver, appWindow)
    const desktop = await desktopRect(this.driver)
    await dragBy(this.driver, await appWindow.findElement(By.css(".window-title-bar")), 0, Math.round(desktop.y - placed.y))
    // 1) ancho pedido: la ventana queda con tamaño fijo (sin esto crece sola con el contenido)
    const start = await rectOf(this.driver, appWindow)
    await dragBy(this.driver, grip, width - start.width, Math.round(desktop.height - start.height))
    // 2) búsqueda binaria de la altura H sin scroll tal que en H - 1 ya hay scroll.
    // No sirve medir la holgura: si el contenido cabe, scrollHeight es igual a clientHeight y no dice cuánto mide.
    const overflows = async () => {
        const size = await contentSize(this.driver, appWindow)
        return size.scrollHeight > size.clientHeight
    }
    const resizeTo = async (height: number) => {
        const current = await rectOf(this.driver, appWindow)
        await dragBy(this.driver, grip, 0, Math.round(height - current.height))
    }
    let fits = Math.round((await rectOf(this.driver, appWindow)).height)
    assert.equal(await overflows(), false, `Precondición inválida: con ${fits} px de alto el contenido ya tiene scroll`)
    let scrolls = WINDOW_MIN_HEIGHT
    await resizeTo(scrolls)
    assert.equal(await overflows(), true, "Precondición inválida: con el alto mínimo el contenido no tiene scroll")
    while (fits - scrolls > 1) {
        const middle = Math.round((fits + scrolls) / 2)
        await resizeTo(middle)
        if (await overflows()) scrolls = middle
        else fits = middle
    }
    await resizeTo(fits)
    const rect = await rectOf(this.driver, appWindow)
    assert.ok(Math.abs(rect.width - width) <= config.tolerancePx && !await overflows(),
        `Precondición inválida: la ventana quedó de ${rect.width} × ${rect.height} px y con scroll`)
})

Then("todo el contenido de la ventana {string} se ve sin scroll", async function (this: PortfolioWorld, title: string) {
    const size = await contentSize(this.driver, await findWindow(this.driver, title))
    assert.ok(size.scrollHeight <= size.clientHeight + 1, `Scroll vertical: contenido ${size.scrollHeight} px en ${size.clientHeight} px visibles`)
    assert.ok(size.scrollWidth <= size.clientWidth + 1, `Scroll horizontal: contenido ${size.scrollWidth} px en ${size.clientWidth} px visibles`)
})
