import { Locator, Page } from "@playwright/test";

export async function openDemo(page: Page): Promise<void> {
    await page.goto("/");
    await page.locator("#iptNgModel").waitFor();
}

/** Chrome on Android goes through the `input` event pipeline of the directive. */
export function isChromeAndroid(userAgent: string): boolean {
    return /chrome/i.test(userAgent) && /android/i.test(userAgent);
}

/** Focuses the field and places the caret, or a selection, without depending on where a click lands. */
export async function select(field: Locator, start: number, end = start): Promise<void> {
    await field.evaluate(
        (input: HTMLInputElement, range) => {
            input.focus();
            input.setSelectionRange(range.start, range.end);
        },
        { start, end },
    );
}

export async function selectAll(field: Locator): Promise<void> {
    await select(field, 0, (await field.inputValue()).length);
}

/** Places the caret right after the last digit, before any suffix. */
export async function focusAtEnd(field: Locator, suffix = ""): Promise<void> {
    await select(field, (await field.inputValue()).length - suffix.length);
}

export function selectionStart(field: Locator): Promise<number> {
    return field.evaluate((input: HTMLInputElement) => input.selectionStart);
}

/** Fills the clipboard through a real copy, which works on every engine without permissions. */
export async function copyToClipboard(page: Page, text: string): Promise<void> {
    await page.evaluate((value) => {
        const source = document.createElement("textarea");
        source.id = "txtClipboardSource";
        source.value = value;
        document.body.prepend(source);
        source.select();
    }, text);
    await page.keyboard.press("ControlOrMeta+c");
    await page.locator("#txtClipboardSource").evaluate((source) => source.remove());
}
