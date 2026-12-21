import assert from "node:assert/strict"
import {By, Origin, until, type WebDriver, type WebElement} from "selenium-webdriver"
import type chrome from "selenium-webdriver/chrome.js"
import {config} from "../../config.ts"

export type Rect = {x: number, y: number, width: number, height: number}

/** Clave donde el Portafolio guarda el escritorio en localStorage (window-storage.ts del Portafolio). */
export const DESKTOP_STORAGE_KEY = "gonifeck:desktop:v1"

/** Pasos del arrastre: varios movimientos cortos imitan a una persona y evitan saltos que la app no registra. */
const DRAG_STEPS = 5

/** Devuelve la ventana (`.window`) cuyo título coincide; falla si no existe. */
export async function findWindow(driver: WebDriver, title: string): Promise<WebElement> {
    for (const appWindow of await driver.findElements(By.css(".window"))) {
        // textContent y no getText: getText devuelve "" si la ventana está oculta (minimizada)
        const windowTitle = await appWindow.findElement(By.css(".window-title")).getAttribute("textContent")
        if ((windowTitle ?? "").trim() === title) return appWindow
    }
    assert.fail(`No hay ventana con título "${title}"`)
}

/** Posición y tamaño del elemento en pantalla, según getBoundingClientRect. */
export async function rectOf(driver: WebDriver, element: WebElement): Promise<Rect> {
    return driver.executeScript("const r = arguments[0].getBoundingClientRect(); return {x: r.x, y: r.y, width: r.width, height: r.height}", element)
}

/** Rectángulo del escritorio: la capa `.desktop-windows` hasta donde empieza la barra de tareas (igual que measureArea del Portafolio). */
export async function desktopRect(driver: WebDriver): Promise<Rect> {
    const layer = await rectOf(driver, await driver.findElement(By.css(".desktop-windows")))
    const taskBar = await rectOf(driver, await driver.findElement(By.css(".taskbar")))
    return {...layer, height: taskBar.y - layer.y}
}

/** Tamaño del viewport (innerWidth × innerHeight). */
export async function viewportSize(driver: WebDriver): Promise<{width: number, height: number}> {
    return driver.executeScript("return {width: innerWidth, height: innerHeight}")
}

/** Arrastra `handle` en pasos cortos, `dx` y `dy` px desde su centro. */
export async function dragBy(driver: WebDriver, handle: WebElement, dx: number, dy: number): Promise<void> {
    let actions = driver.actions().move({origin: handle}).press()
    for (let step = 0; step < DRAG_STEPS; step++) {
        actions = actions.move({origin: Origin.POINTER, x: Math.round(dx / DRAG_STEPS), y: Math.round(dy / DRAG_STEPS), duration: 20})
    }
    await actions.release().perform()
}

/** Toma `handle` en el punto (`grabX`, `grabY`) relativo a su centro y lo suelta en (`x`, `y`) del viewport, en pasos cortos. */
export async function dragTo(driver: WebDriver, handle: WebElement, grabX: number, grabY: number, x: number, y: number): Promise<void> {
    const handleRect = await rectOf(driver, handle)
    const startX = Math.round(handleRect.x + handleRect.width / 2 + grabX)
    const startY = Math.round(handleRect.y + handleRect.height / 2 + grabY)
    let actions = driver.actions().move({origin: Origin.VIEWPORT, x: startX, y: startY}).press()
    for (let step = 1; step <= DRAG_STEPS; step++) {
        const pointX = Math.round(startX + (x - startX) * step / DRAG_STEPS)
        const pointY = Math.round(startY + (y - startY) * step / DRAG_STEPS)
        actions = actions.move({origin: Origin.VIEWPORT, x: pointX, y: pointY, duration: 20})
    }
    await actions.release().perform()
}

/** Cambia el viewport con CDP: más exacto que cambiar el tamaño de la ventana de Chrome. */
export async function setViewport(driver: chrome.Driver, width: number, height: number): Promise<void> {
    await driver.sendDevToolsCommand("Emulation.setDeviceMetricsOverride", {width, height, deviceScaleFactor: 0, mobile: false})
    await driver.wait(async () => (await viewportSize(driver)).width === width, config.timeoutMs)
}

/** Espera a que el escritorio guardado tenga alguna ventana en `position` (el Portafolio guarda 400 ms después del último cambio). */
export async function waitForSavedPosition(driver: WebDriver, position: {x: number, y: number}): Promise<void> {
    await driver.wait(async () => {
        const raw: string | null = await driver.executeScript("return localStorage.getItem(arguments[0])", DESKTOP_STORAGE_KEY)
        const windows: {position: {x: number, y: number} | null}[] = raw ? JSON.parse(raw).windows ?? [] : []
        return windows.some(entry => entry.position && Math.abs(entry.position.x - position.x) <= 1 && Math.abs(entry.position.y - position.y) <= 1)
    }, config.timeoutMs, `El escritorio no se guardó con una ventana en (${position.x}, ${position.y})`)
}

/** Espera a que la ventana con `title` sea visible tras cargar la página, y a que carguen las fuentes. */
export async function waitForWindow(driver: WebDriver, title: string): Promise<WebElement> {
    await driver.wait(until.elementLocated(By.css(".window")), config.timeoutMs)
    const appWindow = await findWindow(driver, title)
    await driver.wait(until.elementIsVisible(appWindow), config.timeoutMs)
    // la ventana aparece con la fuente de reemplazo y cambia de alto al cargar las fuentes web: medir antes da datos falsos
    await driver.executeAsyncScript("document.fonts.ready.then(() => arguments[arguments.length - 1]())")
    return appWindow
}

/** Comprueba que dos medidas coinciden con la tolerancia de config. */
export function assertClose(actual: number, expected: number, label: string): void {
    assert.ok(Math.abs(actual - expected) <= config.tolerancePx, `${label}: esperaba ${expected}, obtuvo ${actual}`)
}
