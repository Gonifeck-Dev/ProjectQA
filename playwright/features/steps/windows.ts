import {expect, type Locator, type Page} from "@playwright/test"
import {config} from "../../config.ts"

export type Rect = {x: number, y: number, width: number, height: number}

/** Clave donde el Portafolio guarda el escritorio en localStorage (window-storage.ts del Portafolio). */
export const DESKTOP_STORAGE_KEY = "gonifeck:desktop:v1"

/** Pasos del arrastre: varios movimientos cortos imitan a una persona y evitan saltos que la app no registra. */
const DRAG_STEPS = 5

/** La ventana (`.window`) cuyo título coincide exacto; incluye ventanas ocultas (minimizadas). */
export function windowByTitle(page: Page, title: string): Locator {
    return page.locator(".window").filter({has: page.locator(".window-title").getByText(title, {exact: true})})
}

/** Espera a que la ventana con `title` sea visible y a que carguen las fuentes. */
export async function waitForWindow(page: Page, title: string): Promise<void> {
    await expect(windowByTitle(page, title)).toBeVisible()
    // la ventana aparece con la fuente de reemplazo y cambia de alto al cargar las fuentes web: medir antes da datos falsos
    await page.evaluate(async () => { await document.fonts.ready })
}

/** Grip de la esquina inferior derecha: vive en el contenedor de react-rnd, no dentro de `.window`. */
export function gripOf(appWindow: Locator): Locator {
    return appWindow.locator("xpath=./ancestor::div[contains(@class, 'react-draggable')][1]//*[contains(@class, 'window-grip')]")
}

/** Posición y tamaño del elemento en pantalla, según getBoundingClientRect. */
export async function rectOf(element: Locator): Promise<Rect> {
    return element.evaluate(node => {
        const r = node.getBoundingClientRect()
        return {x: r.x, y: r.y, width: r.width, height: r.height}
    })
}

/** Rectángulo del escritorio: la capa `.desktop-windows` hasta donde empieza la barra de tareas (igual que measureArea del Portafolio). */
export async function desktopRect(page: Page): Promise<Rect> {
    const layer = await rectOf(page.locator(".desktop-windows"))
    const taskBar = await rectOf(page.locator(".taskbar"))
    return {...layer, height: taskBar.y - layer.y}
}

/** Tamaño del viewport (innerWidth × innerHeight). */
export async function viewportSize(page: Page): Promise<{width: number, height: number}> {
    return page.evaluate(() => ({width: innerWidth, height: innerHeight}))
}

/** Arrastra `handle` en pasos cortos, `dx` y `dy` px desde su centro. */
export async function dragBy(page: Page, handle: Locator, dx: number, dy: number): Promise<void> {
    const box = await rectOf(handle)
    const startX = Math.round(box.x + box.width / 2)
    const startY = Math.round(box.y + box.height / 2)
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + Math.round(dx), startY + Math.round(dy), {steps: DRAG_STEPS})
    await page.mouse.up()
}

/** Toma `handle` en el punto (`grabX`, `grabY`) relativo a su centro y lo suelta en (`x`, `y`) del viewport, en pasos cortos. */
export async function dragTo(page: Page, handle: Locator, grabX: number, grabY: number, x: number, y: number): Promise<void> {
    const box = await rectOf(handle)
    await page.mouse.move(Math.round(box.x + box.width / 2 + grabX), Math.round(box.y + box.height / 2 + grabY))
    await page.mouse.down()
    await page.mouse.move(Math.round(x), Math.round(y), {steps: DRAG_STEPS})
    await page.mouse.up()
}

/** Espera a que el escritorio guardado tenga alguna ventana en `position` (el Portafolio guarda 400 ms después del último cambio). */
export async function waitForSavedPosition(page: Page, position: {x: number, y: number}): Promise<void> {
    await expect.poll(async () => {
        const raw = await page.evaluate(key => localStorage.getItem(key), DESKTOP_STORAGE_KEY)
        const windows: {position: {x: number, y: number} | null}[] = raw ? JSON.parse(raw).windows ?? [] : []
        return windows.some(entry => entry.position && Math.abs(entry.position.x - position.x) <= 1 && Math.abs(entry.position.y - position.y) <= 1)
    }, {message: `El escritorio no se guardó con una ventana en (${position.x}, ${position.y})`}).toBe(true)
}

/** Comprueba que dos medidas coinciden con la tolerancia de config. */
export function expectClose(actual: number, expected: number, label: string): void {
    expect(Math.abs(actual - expected), `${label}: esperaba ${expected}, obtuvo ${actual}`).toBeLessThanOrEqual(config.tolerancePx)
}

/** Ancho y alto visibles de `rect` dentro de `area`. */
export function visibleSize(rect: Rect, area: Rect): {width: number, height: number} {
    return {
        width: Math.min(rect.x + rect.width, area.x + area.width) - Math.max(rect.x, area.x),
        height: Math.min(rect.y + rect.height, area.y + area.height) - Math.max(rect.y, area.y),
    }
}
