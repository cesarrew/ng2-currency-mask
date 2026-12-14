import { expect, test } from "@playwright/test";
import { copyToClipboard, focusAtEnd, isChromeAndroid, openDemo, selectAll } from "../../fixtures/shared/demo.fixture";

test.describe("Restrictions", () => {
    test.beforeEach(async ({ page }) => {
        await openDemo(page);
    });

    test.describe("when editing a read only field", () => {
        test.beforeEach(async ({ page }) => {
            await focusAtEnd(page.locator("#iptReadOnly"));
        });

        test("should not accept typing", async ({ page }) => {
            await page.keyboard.type("5-");

            await expect(page.locator("#iptReadOnly")).toHaveValue("$ 42.00");
        });

        test("should not accept deleting", async ({ page }) => {
            await page.keyboard.press("Backspace");
            await page.keyboard.press("Delete");

            await expect(page.locator("#iptReadOnly")).toHaveValue("$ 42.00");
        });

        test("should not accept cutting or pasting", async ({ page }) => {
            await copyToClipboard(page, "999");
            await selectAll(page.locator("#iptReadOnly"));
            await page.keyboard.press("ControlOrMeta+x");
            await page.keyboard.press("ControlOrMeta+v");

            await expect(page.locator("#iptReadOnly")).toHaveValue("$ 42.00");
            await expect(page.locator("#outReadOnly")).toHaveText("42");
        });
    });

    test.describe("when the control is enabled again", () => {
        test("should accept typing", async ({ page }) => {
            await expect(page.locator("#iptToggle")).toBeDisabled();
            await page.getByRole("button", { name: "Toggle Disabled" }).click();
            await focusAtEnd(page.locator("#iptToggle"));
            await page.keyboard.type("3");

            await expect(page.locator("#iptToggle")).toHaveValue("$ 150.03");
        });
    });

    test.describe("when the max length is reached", () => {
        test.beforeEach(async ({ page }) => {
            await focusAtEnd(page.locator("#iptMaxLength"));
            await page.keyboard.type("12345");
            await expect(page.locator("#iptMaxLength")).toHaveValue("$ 123.45");
        });

        test("should not accept more digits", async ({ page }) => {
            await page.keyboard.type("6");

            await expect(page.locator("#iptMaxLength")).toHaveValue("$ 123.45");
            await expect(page.locator("#outMaxLength")).toHaveText("123.45");
        });

        test("should still replace a selected value", async ({ page, userAgent }) => {
            test.fail(isChromeAndroid(userAgent), "Known limitation: Chrome on Android rejects edits over a selection.");

            await selectAll(page.locator("#iptMaxLength"));
            await page.keyboard.type("6");

            await expect(page.locator("#iptMaxLength")).toHaveValue("$ 0.06");
        });
    });
});
