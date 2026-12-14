import { expect, test } from "@playwright/test";
import { focusAtEnd, isChromeAndroid, openDemo, selectAll } from "../../fixtures/shared/demo.fixture";

test.describe("Typing", () => {
    test.beforeEach(async ({ page }) => {
        await openDemo(page);
    });

    test.describe("when typing digits in an empty field", () => {
        test.beforeEach(async ({ page }) => {
            await focusAtEnd(page.locator("#iptMaxLength"));
        });

        test("should fill the value from the cents", async ({ page }) => {
            await page.keyboard.type("5");

            await expect(page.locator("#iptMaxLength")).toHaveValue("$ 0.05");
            await expect(page.locator("#outMaxLength")).toHaveText("0.05");
        });

        test("should ignore leading zeros", async ({ page }) => {
            await page.keyboard.type("007");

            await expect(page.locator("#iptMaxLength")).toHaveValue("$ 0.07");
        });

        test("should not accept letters", async ({ page }) => {
            test.fail(true, "Known bug: a non digit typed in an empty field fills it with zero.");

            await page.keyboard.type("abc");

            await expect(page.locator("#iptMaxLength")).toHaveValue("");
        });
    });

    test.describe("when typing after an existing value", () => {
        test.beforeEach(async ({ page }) => {
            await focusAtEnd(page.locator("#iptNgModel"));
        });

        test("should regroup the thousands and keep the model numeric", async ({ page }) => {
            await page.keyboard.type("345");

            await expect(page.locator("#iptNgModel")).toHaveValue("R$ 10.003,45");
            await expect(page.locator("#outNgModel")).toContainText("10003.45");
        });

        test("should not accept letters or separators", async ({ page }) => {
            await page.keyboard.type("a.,$ ");

            await expect(page.locator("#iptNgModel")).toHaveValue("R$ 10,00");
        });
    });

    test.describe("when typing in a field with a suffix and no decimals", () => {
        test("should insert the digits before the suffix", async ({ page }) => {
            await focusAtEnd(page.locator("#iptNoDecimals"), " pts");
            await page.keyboard.type("7");

            await expect(page.locator("#iptNoDecimals")).toHaveValue("15,007 pts");
            await expect(page.locator("#outNoDecimals")).toHaveText("15007");
        });
    });

    test.describe("when typing over a selected value", () => {
        test.fail(({ userAgent }) => isChromeAndroid(userAgent), "Known limitation: Chrome on Android rejects edits over a selection.");

        test("should replace the whole value", async ({ page }) => {
            await selectAll(page.locator("#iptFormControl"));
            await page.keyboard.type("7");

            await expect(page.locator("#iptFormControl")).toHaveValue("R$ 0,07");
            await expect(page.locator("#outFormControl")).toContainText("0.07");
        });
    });

    test.describe("when pressing navigation keys that submit or leave the field", () => {
        test("should submit the form with Enter", async ({ page }) => {
            await focusAtEnd(page.locator("#iptSubmit"));
            await page.keyboard.press("Enter");

            await expect(page.locator("#outSubmitCount")).toHaveText("1");
        });

        test("should move the focus away with Tab", async ({ page }) => {
            await focusAtEnd(page.locator("#iptNgModel"));
            await page.keyboard.press("Tab");

            await expect(page.locator("#iptNgModel")).not.toBeFocused();
            await expect(page.locator("#iptNgModel")).toHaveValue("R$ 10,00");
        });
    });
});
