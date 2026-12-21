import {expect} from "@playwright/test"
import {Then, When} from "./fixtures.ts"
import {desktopRect, dragBy, dragTo, expectClose, rectOf, viewportSize, waitForSavedPosition, windowByTitle} from "./windows.ts"

/** Margen en px entre el puntero y el borde (o los botones _ □ X) al tomar la barra de título. */
const GRAB_MARGIN = 10

When("arrastro la ventana {string} {int} px en horizontal y {int} px en vertical", async ({page}, title: string, dx: number, dy: number) => {
    await dragBy(page, windowByTitle(page, title).locator(".window-title-bar"), dx, dy)
})

When("arrastro la ventana {string} hasta el borde {word} de la pantalla", async ({page}, title: string, edge: string) => {
    const appWindow = windowByTitle(page, title)
    const titleBar = appWindow.locator(".window-title-bar")
    const bar = await rectOf(titleBar)
    const controls = await rectOf(appWindow.locator(".window-controls"))
    const viewport = await viewportSize(page)
    const leftGrab = -bar.width / 2 + GRAB_MARGIN
    // a la derecha se toma justo antes de los botones: sobre ellos el arrastre no empieza
    const rightGrab = controls.x - GRAB_MARGIN - (bar.x + bar.width / 2)
    const centerX = Math.round(bar.x + bar.width / 2)
    const centerY = Math.round(bar.y + bar.height / 2)
    const targets: Record<string, [number, number, number, number]> = {
        derecho: [leftGrab, 0, viewport.width - 1, centerY],
        izquierdo: [rightGrab, 0, 0, centerY],
        inferior: [0, 0, centerX, viewport.height - 1],
        superior: [0, 0, centerX, 0],
    }
    const target = targets[edge]
    expect(target, `Borde desconocido "${edge}": usa derecho, izquierdo, inferior o superior`).toBeDefined()
    await dragTo(page, titleBar, ...target!)
})

When("recargo la página cuando se guardó la posición de la ventana {string}", async ({page}, title: string) => {
    const rect = await rectOf(windowByTitle(page, title))
    const desktop = await desktopRect(page)
    await waitForSavedPosition(page, {x: Math.round(rect.x - desktop.x), y: Math.round(rect.y - desktop.y)})
    await page.reload()
    await expect(windowByTitle(page, title)).toBeVisible()
})

Then("la ventana {string} se desplazó {int} px en horizontal y {int} px en vertical", async ({page, scenario}, title: string, dx: number, dy: number) => {
    expect(scenario.savedRect, "El escenario no anotó la posición antes de comprobarla").toBeDefined()
    const end = await rectOf(windowByTitle(page, title))
    expectClose(end.x - scenario.savedRect!.x, dx, "desplazamiento x")
    expectClose(end.y - scenario.savedRect!.y, dy, "desplazamiento y")
})
