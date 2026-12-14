import { expect, test } from "@playwright/test";
import { focusAtEnd, openDemo } from "../../fixtures/shared/demo.fixture";

test.describe("Sign", () => {
    test.beforeEach(async ({ page }) => {
        await openDemo(page);
    });

    test.describe("when pressing minus", () => {
        test.beforeEach(async ({ page }) => {
            await focusAtEnd(page.locator("#iptNgModel"));
            await page.keyboard.type("-");
        });

        test("should make the value negative", async ({ page }) => {
            await expect(page.locator("#iptNgModel")).toHaveValue("-R$ 10,00");
            await expect(page.locator("#outNgModel")).toContainText("-10");
        });

        test("should not add a second sign when pressed again", async ({ page }) => {
            await page.keyboard.type("-");

            await expect(page.locator("#iptNgModel")).toHaveValue("-R$ 10,00");
        });

        test("should keep the sign while more digits are typed", async ({ page }) => {
            await page.keyboard.type("5");

            await expect(page.locator("#iptNgModel")).toHaveValue("-R$ 100,05");
        });

        test("should make the value positive again with plus", async ({ page }) => {
            await page.keyboard.type("+");

            await expect(page.locator("#iptNgModel")).toHaveValue("R$ 10,00");
        });
    });

    test.describe("when pressing minus on zero", () => {
        test("should not add the sign", async ({ page }) => {
            await focusAtEnd(page.locator("#iptMaxLength"));
            await page.keyboard.type("0-");

            await expect(page.locator("#iptMaxLength")).toHaveValue("$ 0.00");
        });
    });

    test.describe("when pressing minus on a field that does not allow negative values", () => {
        test("should not add the sign", async ({ page }) => {
            await focusAtEnd(page.locator("#iptPositive"));
            await page.keyboard.type("-");

            await expect(page.locator("#iptPositive")).toHaveValue("$ 5.00");
            await expect(page.locator("#outPositive")).toHaveText("5");
        });
    });
});
