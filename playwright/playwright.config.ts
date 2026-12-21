import {defineConfig} from "@playwright/test"
import {cucumberReporter, defineBddConfig} from "playwright-bdd"
import {config} from "./config.ts"

const testDir = defineBddConfig({
    features: "features/*.feature",
    steps: "features/steps/*.ts",
})

export default defineConfig({
    testDir,
    timeout: 30_000,
    expect: {timeout: config.timeoutMs},
    reporter: [["list"], cucumberReporter("html", {outputFile: "reports/cucumber.html"})],
    use: {
        channel: "chrome", // el mismo Chrome que usa Selenium: no descarga otro navegador
        headless: config.headless,
        viewport: config.windowSize,
        locale: config.language,
        screenshot: "only-on-failure",
    },
})
