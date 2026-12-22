import {After, Before, setDefaultTimeout, setWorldConstructor, Status, World} from "@cucumber/cucumber"
import {Builder, logging} from "selenium-webdriver"
import chrome from "selenium-webdriver/chrome.js"
import {config} from "../../config.ts"
import {setViewport, type Rect} from "./windows.ts"

setDefaultTimeout(30_000)

/** Estado de un escenario: cada uno tiene su propio Chrome, sin localStorage de otro. */
export class PortfolioWorld extends World {
    /** Chrome de este escenario (chrome.Driver: permite comandos CDP como cambiar el viewport). */
    driver!: chrome.Driver
    /** Posición y tamaño anotados con el step "anoto la posición y el tamaño...". */
    savedRect?: Rect
}
setWorldConstructor(PortfolioWorld)

Before(async function (this: PortfolioWorld) {
    const options = new chrome.Options() // separado: los tipos 4.35 fallan si se encadena addArguments
    options.addArguments(`--lang=${config.language}`, `--window-size=${config.windowSize.width},${config.windowSize.height}`)
    // En Linux Chrome ignora --lang y usa el LANG del sistema; esta preferencia fija navigator.languages
    options.setUserPreferences({ "intl.accept_languages": config.language })
    // headless no tiene mouse: sin esto, (pointer: fine) es false y el Portafolio no ofrece redimensionar
    options.addArguments("--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2")
    if (config.headless) options.addArguments("--headless=new")
    const logPrefs = new logging.Preferences()
    logPrefs.setLevel(logging.Type.BROWSER, logging.Level.ALL)
    options.setLoggingPrefs(logPrefs)
    this.driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build() as chrome.Driver
    // --window-size incluye la interfaz del navegador (el viewport quedaba en 1280×657): se fija el viewport exacto
    await setViewport(this.driver, config.windowSize.width, config.windowSize.height)
})

After(async function (this: PortfolioWorld, {result}) {
    if (result?.status === Status.FAILED) {
        this.attach(await this.driver.takeScreenshot(), {mediaType: "base64:image/png"})
        const consoleLines = (await this.driver.manage().logs().get(logging.Type.BROWSER)).map(entry => `${entry.level.name} ${entry.message}`)
        this.attach(consoleLines.join("\n") || "(consola vacía)", {mediaType: "text/plain"})
    }
    await this.driver?.quit()
})
