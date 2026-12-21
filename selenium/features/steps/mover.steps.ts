import {Then, When} from "@cucumber/cucumber"
import {By} from "selenium-webdriver"
import assert from "node:assert/strict"
import {assertClose, desktopRect, dragBy, dragTo, findWindow, rectOf, viewportSize, waitForSavedPosition, waitForWindow} from "../support/windows.ts"
import type {PortfolioWorld} from "../support/world.ts"

/** Margen en px entre el puntero y el borde (o los botones _ □ X) al tomar la barra de título. */
const GRAB_MARGIN = 10

When("arrastro la ventana {string} {int} px en horizontal y {int} px en vertical", async function (this: PortfolioWorld, title: string, dx: number, dy: number) {
    const titleBar = await (await findWindow(this.driver, title)).findElement(By.css(".window-title-bar"))
    await dragBy(this.driver, titleBar, dx, dy)
})

When("arrastro la ventana {string} hasta el borde {word} de la pantalla", async function (this: PortfolioWorld, title: string, edge: string) {
    const appWindow = await findWindow(this.driver, title)
    const titleBar = await appWindow.findElement(By.css(".window-title-bar"))
    const bar = await rectOf(this.driver, titleBar)
    const controls = await rectOf(this.driver, await appWindow.findElement(By.css(".window-controls")))
    const viewport = await viewportSize(this.driver)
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
    assert.ok(target, `Borde desconocido "${edge}": usa derecho, izquierdo, inferior o superior`)
    await dragTo(this.driver, titleBar, ...target)
})

When("recargo la página cuando se guardó la posición de la ventana {string}", async function (this: PortfolioWorld, title: string) {
    const rect = await rectOf(this.driver, await findWindow(this.driver, title))
    const desktop = await desktopRect(this.driver)
    await waitForSavedPosition(this.driver, {x: Math.round(rect.x - desktop.x), y: Math.round(rect.y - desktop.y)})
    await this.driver.navigate().refresh()
    await waitForWindow(this.driver, title)
})

Then("la ventana {string} se desplazó {int} px en horizontal y {int} px en vertical", async function (this: PortfolioWorld, title: string, dx: number, dy: number) {
    assert.ok(this.savedRect, "El escenario no anotó la posición antes de comprobarla")
    const end = await rectOf(this.driver, await findWindow(this.driver, title))
    assertClose(end.x - this.savedRect.x, dx, "desplazamiento x")
    assertClose(end.y - this.savedRect.y, dy, "desplazamiento y")
})
