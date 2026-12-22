import {test as base, createBdd} from "playwright-bdd"
import type {Rect} from "./windows.ts"

/** Estado de un escenario: lo que en Selenium guardaba el World. */
type Scenario = {savedRect?: Rect, consoleErrors: string[]}

export const test = base.extend<{scenario: Scenario, consoleLog: void}>({
    scenario: async ({}, use) => {
        await use({consoleErrors: []})
    },
    // en cada escenario guarda la consola del navegador y la adjunta al reporte si falla
    consoleLog: [async ({page, scenario}, use, testInfo) => {
        const lines: string[] = []
        page.on("console", message => {
            lines.push(`[${message.type()}] ${message.text()}`)
            if (message.type() === "error") scenario.consoleErrors.push(message.text())
        })
        page.on("pageerror", error => scenario.consoleErrors.push(error.message))
        await use()
        if (testInfo.status !== testInfo.expectedStatus && lines.length > 0) {
            await testInfo.attach("consola", {body: lines.join("\n"), contentType: "text/plain"})
        }
    }, {auto: true}],
})

export const {Given, When, Then} = createBdd(test)
