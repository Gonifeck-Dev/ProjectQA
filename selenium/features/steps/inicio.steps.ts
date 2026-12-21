import {Given, When} from "@cucumber/cucumber"
import {By, until} from "selenium-webdriver"
import {config} from "../../config.ts"
import {findWindow, rectOf} from "../support/windows.ts"
import type {PortfolioWorld} from "../support/world.ts"

Given("que la red del navegador es lenta", async function (this: PortfolioWorld) {
    // Selenium no retrasa una petición puntual de forma simple: se limita toda la red por CDP
    await this.driver.sendDevToolsCommand("Network.enable", {})
    await this.driver.sendDevToolsCommand("Network.emulateNetworkConditions", {offline: false, latency: 300, downloadThroughput: 200_000, uploadThroughput: 200_000})
})

When("abro el Portafolio y anoto el tamaño de la ventana {string} apenas aparece", async function (this: PortfolioWorld, title: string) {
    await this.driver.get(config.baseUrl)
    await this.driver.wait(until.elementLocated(By.css(".window")), 30_000)
    const appWindow = await findWindow(this.driver, title)
    await this.driver.wait(until.elementIsVisible(appWindow), config.timeoutMs)
    this.savedRect = await rectOf(this.driver, appWindow)
})

When("terminan de cargar las fuentes", async function (this: PortfolioWorld) {
    await this.driver.executeAsyncScript("document.fonts.ready.then(() => arguments[arguments.length - 1]())")
})
