import { expect, test } from "@playwright/test";
import { focusAtEnd, openDemo, select, selectAll } from "../../fixtures/shared/demo.fixture";

test.describe("Deleting", () => {
    test.beforeEach(async ({ page }) => {
        await openDemo(page);
    });

    test.describe("when pressing Backspace at the end of the value", () => {
        test.beforeEach(async ({ page }) => {
            await focusAtEnd(page.locator("#iptFormControl"));
        });

        test("should remove the last digit", async ({ page }) => {
            await page.keyboard.press("Backspace");

            await expect(page.locator("#iptFormControl")).toHaveValue("R$ 2,00");
            await expect(page.locator("#outFormControl")).toContainText("2");
        });

        test("should empty the field after removing every digit", async ({ page }) => {
            for (let i = 0; i < 5; i++) {
                await page.keyboard.press("Backspace");
            }

            await expect(page.locator("#iptFormControl")).toHaveValue("");
            await expect(page.locator("#outFormControl")).toHaveText("-->");
        });
    });

    test.describe("when deleting a fully selected value", () => {
        for (const key of ["Backspace", "Delete"]) {
            test(`should empty the field with ${key}`, async ({ page }) => {
                await selectAll(page.locator("#iptFormControl"));
                await page.keyboard.press(key);

                await expect(page.locator("#iptFormControl")).toHaveValue("");
                await expect(page.locator("#outFormControl")).toHaveText("-->");
            });
        }
    });

    test.describe("when deleting in the middle of the value", () => {
        test("should remove the next digit with Delete", async ({ page }) => {
            await select(page.locator("#iptDynamic"), "$ 1,".length);
            await page.keyboard.press("Delete");

            await expect(page.locator("#iptDynamic")).toHaveValue("$ 134.56");
        });

        test("should remove the digit before a thousands separator with Backspace", async ({ page }) => {
            await select(page.locator("#iptDynamic"), "$ 1,".length);
            await page.keyboard.press("Backspace");

            await expect(page.locator("#iptDynamic")).toHaveValue("$ 234.56");
        });

        test("should remove the digit after a thousands separator with Delete", async ({ page }) => {
            await select(page.locator("#iptDynamic"), "$ 1".length);
            await page.keyboard.press("Delete");

            await expect(page.locator("#iptDynamic")).toHaveValue("$ 134.56");
        });

        test("should remove only the selected digits", async ({ page }) => {
            await select(page.locator("#iptDynamic"), "$ 1,".length, "$ 1,23".length);
            await page.keyboard.press("Backspace");

            await expect(page.locator("#iptDynamic")).toHaveValue("$ 14.56");
            await expect(page.locator("#outDynamic")).toHaveText("14.56");
        });
    });
});
