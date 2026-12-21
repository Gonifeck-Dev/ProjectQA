import {Then, When} from "@cucumber/cucumber"
import {By} from "selenium-webdriver"
import assert from "node:assert/strict"
import {assertClose, desktopRect, findWindow, rectOf} from "../support/windows.ts"
import type {PortfolioWorld} from "../support/world.ts"

When("hago clic en {string} de la ventana {string}", async function (this: PortfolioWorld, button: string, title: string) {
    const appWindow = await findWindow(this.driver, title)
    await appWindow.findElement(By.css(`[aria-label='${button}']`)).click()
})

When("abro la app {string} desde su ícono del escritorio", async function (this: PortfolioWorld, label: string) {
    for (const icon of await this.driver.findElements(By.css(".desktop-icon"))) {
        if (await icon.findElement(By.css(".desktop-icon-label")).getText() !== label) continue
        await this.driver.actions().doubleClick(icon).perform()
        return
    }
    assert.fail(`No hay ícono "${label}" en el escritorio`)
})

Then("no queda ninguna ventana abierta", async function (this: PortfolioWorld) {
    assert.equal((await this.driver.findElements(By.css(".window"))).length, 0)
})

Then("la ventana {string} ocupa todo el escritorio", async function (this: PortfolioWorld, title: string) {
    const rect = await rectOf(this.driver, await findWindow(this.driver, title))
    const desktop = await desktopRect(this.driver)
    assertClose(rect.x, desktop.x, "x")
    assertClose(rect.y, desktop.y, "y")
    assertClose(rect.width, desktop.width, "ancho")
    assertClose(rect.height, desktop.height, "alto")
})
