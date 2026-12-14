import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    forbidOnly: !!process.env["CI"],
    projects: [
        { name: "chrome", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "safari", use: { ...devices["Desktop Safari"] } },
        { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
        { name: "mobile-safari", use: { ...devices["iPhone 15"] } },
    ],
    reporter: [["html", { open: "never" }], ["junit", { outputFile: "playwright-report/junit.xml" }], ["list"]],
    testDir: "./e2e",
    use: {
        baseURL: process.env["PLAYWRIGHT_TEST_BASE_URL"] ?? "http://localhost:4200",
        trace: "on-first-retry",
    },
    workers: "100%",
});
