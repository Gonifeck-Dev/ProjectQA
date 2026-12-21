import {expect, type Locator} from "@playwright/test"
import {config} from "../../config.ts"
import {Then, When} from "./fixtures.ts"
import {desktopRect, dragBy, gripOf, rectOf, windowByTitle} from "./windows.ts"

/** Alto mínimo de la ventana en el Portafolio (WINDOW_MIN_HEIGHT de position.ts). */
const WINDOW_MIN_HEIGHT = 180

type ContentSize = {scrollWidth: number, clientWidth: number, scrollHeight: number, clientHeight: number}

/** Medidas del área de contenido de la ventana (`.window-content`, la que muestra scroll). */
async function contentSize(appWindow: Locator): Promise<ContentSize> {
    return appWindow.locator(".window-content").evaluate(c => ({scrollWidth: c.scrollWidth, clientWidth: c.clientWidth, scrollHeight: c.scrollHeight, clientHeight: c.clientHeight}))
}

When("hago clic en el botón {string} de la barra de tareas", async ({page}, label: string) => {
    await page.locator(".taskbar-task button").filter({hasText: label}).click()
})

When("cambio el idioma desde la barra de tareas", async ({page}) => {
    const languageButton = page.locator(".taskbar-lang")
    const labelBefore = await languageButton.getAttribute("aria-label")
    await languageButton.click()
    await expect(languageButton, "El idioma no cambió").not.toHaveAttribute("aria-label", labelBefore ?? "")
})

When("ajusto la ventana {string} a {int} px de ancho y a la altura mínima sin scroll", async ({page}, title: string, width: number) => {
    const appWindow = windowByTitle(page, title)
    const grip = gripOf(appWindow)
    // 0) la ventana sube al borde superior del escritorio: así tiene todo el alto disponible para crecer
    const placed = await rectOf(appWindow)
    const desktop = await desktopRect(page)
    await dragBy(page, appWindow.locator(".window-title-bar"), 0, desktop.y - placed.y)
    // 1) ancho pedido: la ventana queda con tamaño fijo (sin esto crece sola con el contenido)
    const start = await rectOf(appWindow)
    await dragBy(page, grip, width - start.width, desktop.height - start.height)
    // 2) búsqueda binaria de la altura H sin scroll tal que en H - 1 ya hay scroll.
    // No sirve medir la holgura: si el contenido cabe, scrollHeight es igual a clientHeight y no dice cuánto mide.
    const overflows = async () => {
        const size = await contentSize(appWindow)
        return size.scrollHeight > size.clientHeight
    }
    const resizeTo = async (height: number) => {
        const current = await rectOf(appWindow)
        await dragBy(page, grip, 0, height - current.height)
    }
    let fits = Math.round((await rectOf(appWindow)).height)
    expect(await overflows(), `Precondición inválida: con ${fits} px de alto el contenido ya tiene scroll`).toBe(false)
    let scrolls = WINDOW_MIN_HEIGHT
    await resizeTo(scrolls)
    expect(await overflows(), "Precondición inválida: con el alto mínimo el contenido no tiene scroll").toBe(true)
    while (fits - scrolls > 1) {
        const middle = Math.round((fits + scrolls) / 2)
        await resizeTo(middle)
        if (await overflows()) scrolls = middle
        else fits = middle
    }
    await resizeTo(fits)
    const rect = await rectOf(appWindow)
    expect(Math.abs(rect.width - width) <= config.tolerancePx && !await overflows(),
        `Precondición inválida: la ventana quedó de ${rect.width} × ${rect.height} px y con scroll`).toBe(true)
})

Then("todo el contenido de la ventana {string} se ve sin scroll", async ({page}, title: string) => {
    const size = await contentSize(windowByTitle(page, title))
    expect(size.scrollHeight, `Scroll vertical: contenido ${size.scrollHeight} px en ${size.clientHeight} px visibles`).toBeLessThanOrEqual(size.clientHeight + 1)
    expect(size.scrollWidth, `Scroll horizontal: contenido ${size.scrollWidth} px en ${size.clientWidth} px visibles`).toBeLessThanOrEqual(size.clientWidth + 1)
})
