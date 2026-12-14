import { expect, test } from "@playwright/test";
import { copyToClipboard, focusAtEnd, isChromeAndroid, openDemo, selectAll } from "../../fixtures/shared/demo.fixture";

test.describe("Clipboard", () => {
    test.beforeEach(async ({ page }) => {
        await openDemo(page);
    });

    test.describe("when pasting into an empty field", () => {
        test.fail(({ userAgent }) => isChromeAndroid(userAgent), "Known bug: Chrome on Android keeps only the first pasted digit.");

        test("should mask the pasted digits and update the model", async ({ page }) => {
            await copyToClipboard(page, "123456");
            await focusAtEnd(page.locator("#iptMaxLength"));
            await page.keyboard.press("ControlOrMeta+v");

            await expect(page.locator("#iptMaxLength")).toHaveValue("$ 1,234.56");
            await expect(page.locator("#outMaxLength")).toHaveText("1234.56");
        });
    });

    test.describe("when pasting over a selected value", () => {
        test.fail(({ userAgent }) => isChromeAndroid(userAgent), "Known limitation: Chrome on Android rejects pasting over a value.");

        test("should accept an already formatted value", async ({ page }) => {
            await copyToClipboard(page, "R$ 9.876,54");
            await selectAll(page.locator("#iptNgModel"));
            await page.keyboard.press("ControlOrMeta+v");

            await expect(page.locator("#iptNgModel")).toHaveValue("R$ 9.876,54");
            await expect(page.locator("#outNgModel")).toContainText("9876.54");
        });

        test("should empty the field when the text has no digits", async ({ page }) => {
            await copyToClipboard(page, "abc");
            await selectAll(page.locator("#iptNgModel"));
            await page.keyboard.press("ControlOrMeta+v");

            await expect(page.locator("#iptNgModel")).toHaveValue("");
        });
    });

    test.describe("when cutting the whole value", () => {
        test.fail(({ userAgent }) => isChromeAndroid(userAgent), "Known limitation: Chrome on Android does not handle the cut event.");

        test("should empty the field and the model", async ({ page }) => {
            await selectAll(page.locator("#iptNgModel"));
            await page.keyboard.press("ControlOrMeta+x");

            await expect(page.locator("#iptNgModel")).toHaveValue("");
            await expect(page.locator("#outNgModel")).toHaveText("-->");
        });
    });

    test.describe("when copying the value", () => {
        test("should not change the field", async ({ page }) => {
            await selectAll(page.locator("#iptNgModel"));
            await page.keyboard.press("ControlOrMeta+c");

            await expect(page.locator("#iptNgModel")).toHaveValue("R$ 10,00");
        });
    });
});
