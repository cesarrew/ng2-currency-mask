import { expect, test } from "@playwright/test";
import { focusAtEnd, openDemo } from "../../fixtures/shared/demo.fixture";

test.describe("Forms Integration", () => {
    test.beforeEach(async ({ page }) => {
        await openDemo(page);
    });

    test.describe("when leaving a field", () => {
        test("should mark the control as touched only after the blur", async ({ page }) => {
            await focusAtEnd(page.locator("#iptRange"));
            await expect(page.locator("#txtRangeState")).toHaveText("Valid / Untouched");

            await page.locator("#iptRange").blur();

            await expect(page.locator("#txtRangeState")).toHaveText("Valid / Touched");
        });
    });

    test.describe("when typing beyond the limits", () => {
        test("should mark the field as invalid and valid again after deleting", async ({ page }) => {
            await focusAtEnd(page.locator("#iptRange"));
            await page.keyboard.type("9");

            await expect(page.locator("#iptRange")).toContainClass("ng-invalid");
            await expect(page.locator("#txtRangeState")).toContainText("Invalid");

            await page.keyboard.press("Backspace");

            await expect(page.locator("#iptRange")).toContainClass("ng-valid");
        });
    });

    test.describe("when editing a field of a form array", () => {
        test("should update only its own control", async ({ page }) => {
            await focusAtEnd(page.locator("#iptFormArray1"));
            await page.keyboard.type("1");

            await expect(page.locator("#outFormArray1")).toContainText("400.01");
            await expect(page.locator("#iptFormArray0")).toHaveValue("$ 30.00");
            await expect(page.locator("#iptFormArray2")).toHaveValue("$ 50.00");
        });
    });

    test.describe("when editing an Angular Material field", () => {
        test("should mask the value and update the model", async ({ page }) => {
            await focusAtEnd(page.locator("#iptMaterial"));
            await page.keyboard.type("1");

            await expect(page.locator("#iptMaterial")).toHaveValue("$ 600,01");
            await expect(page.locator("#outMaterial")).toContainText("600.01");
        });
    });

    test.describe("when editing a field configured globally", () => {
        test("should mask with the global config", async ({ page }) => {
            await focusAtEnd(page.locator("#iptGlobalConfig"), " €");
            await page.keyboard.type("5");

            await expect(page.locator("#iptGlobalConfig")).toHaveValue("100,05 €");
            await expect(page.locator("#outGlobalConfig")).toHaveText("100.05");
        });
    });

    test.describe("when the options change at runtime", () => {
        test("should keep typing with the new options", async ({ page }) => {
            await page.getByRole("button", { name: "Switch Currency" }).click();
            await expect(page.locator("#iptDynamic")).toHaveValue("R$ 1.234,56");
            await focusAtEnd(page.locator("#iptDynamic"));
            await page.keyboard.type("7");

            await expect(page.locator("#iptDynamic")).toHaveValue("R$ 12.345,67");
        });
    });

    test.describe("when the model is changed by code", () => {
        test("should keep typing from the new value", async ({ page }) => {
            await page.getByRole("button", { name: "Set Value" }).click();
            await expect(page.locator("#iptDynamic")).toHaveValue("$ 99.90");
            await focusAtEnd(page.locator("#iptDynamic"));
            await page.keyboard.type("1");

            await expect(page.locator("#outDynamic")).toHaveText("999.01");
        });
    });

    test.describe("when editing a field without a forms binding", () => {
        test.fail(true, "Known bug: without a forms binding, typing and blurring call callbacks that were never registered.");

        test("should mask the typed value without errors", async ({ page }) => {
            const errors: string[] = [];
            page.on("pageerror", (error) => errors.push(error.message));
            page.on("console", (message) => message.type() === "error" && errors.push(message.text()));

            await focusAtEnd(page.locator("#iptUnbound"));
            await page.keyboard.type("12");
            await page.locator("#iptUnbound").blur();

            await expect(page.locator("#iptUnbound")).toHaveValue("$ 0.12");
            expect(errors).toEqual([]);
        });
    });
});
