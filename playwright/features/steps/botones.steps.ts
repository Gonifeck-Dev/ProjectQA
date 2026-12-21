import {expect} from "@playwright/test"
import {Then, When} from "./fixtures.ts"
import {desktopRect, expectClose, rectOf, windowByTitle} from "./windows.ts"

When("hago clic en {string} de la ventana {string}", async ({page}, button: string, title: string) => {
    await windowByTitle(page, title).getByLabel(button, {exact: true}).click()
})

When("abro la app {string} desde su ícono del escritorio", async ({page}, label: string) => {
    await page.locator(".desktop-icon").filter({has: page.locator(".desktop-icon-label").getByText(label, {exact: true})}).dblclick()
})

Then("no queda ninguna ventana abierta", async ({page}) => {
    await expect(page.locator(".window")).toHaveCount(0)
})

Then("la ventana {string} ocupa todo el escritorio", async ({page}, title: string) => {
    const rect = await rectOf(windowByTitle(page, title))
    const desktop = await desktopRect(page)
    expectClose(rect.x, desktop.x, "x")
    expectClose(rect.y, desktop.y, "y")
    expectClose(rect.width, desktop.width, "ancho")
    expectClose(rect.height, desktop.height, "alto")
})
