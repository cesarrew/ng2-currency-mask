import { expect, test } from "@playwright/test";
import { isChromeAndroid, openDemo, select, selectionStart } from "../../fixtures/shared/demo.fixture";

test.describe("Cursor", () => {
    test.beforeEach(async ({ page }) => {
        await openDemo(page);
    });

    test.describe("when clicking outside the number", () => {
        test("should move the cursor before the suffix", async ({ page }) => {
            const field = page.locator("#iptNoDecimals");
            const box = await field.boundingBox();

            await field.click({ position: { x: box.width - 3, y: box.height / 2 } });

            await expect.poll(() => selectionStart(field)).toBe("1,500".length);
        });
    });

    test.describe("when pressing Home or End", () => {
        test.skip(({ userAgent }) => /android|iphone/i.test(userAgent), "Mobile keyboards have no Home or End keys.");

        test("should keep the cursor after the prefix", async ({ page }) => {
            const field = page.locator("#iptNgModel");
            await select(field, "R$ 10,00".length);
            await page.keyboard.press("Home");

            await expect.poll(() => selectionStart(field)).toBe("R$ ".length);
        });

        test("should keep the cursor before the suffix", async ({ page }) => {
            const field = page.locator("#iptNoDecimals");
            await select(field, 0);
            await page.keyboard.press("End");

            await expect.poll(() => selectionStart(field)).toBe("1,500".length);
        });
    });

    test.describe("when typing in the middle of the value", () => {
        test.beforeEach(async ({ page }) => {
            await select(page.locator("#iptDynamic"), "$ 1,".length);
            await page.keyboard.type("9");
        });

        test("should insert the digit at the cursor", async ({ page, userAgent }) => {
            test.skip(isChromeAndroid(userAgent), "Chrome on Android only accepts edits at the end.");

            await expect(page.locator("#iptDynamic")).toHaveValue("$ 19,234.56");
            await expect.poll(() => selectionStart(page.locator("#iptDynamic"))).toBe("$ 19,".length);
        });

        test("should not change the value on Chrome for Android", async ({ page, userAgent }) => {
            test.skip(!isChromeAndroid(userAgent), "Specific to Chrome on Android.");

            await expect(page.locator("#iptDynamic")).toHaveValue("$ 1,234.56");
        });
    });
});
