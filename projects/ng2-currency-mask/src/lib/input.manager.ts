export interface InputSelection {
    selectionStart: number;
    selectionEnd: number;
}

export class InputManager {
    private _storedRawValue: string;

    constructor(private htmlInputElement: HTMLInputElement) {}

    setCursorAt(position: number): void {
        this.htmlInputElement.focus();
        this.htmlInputElement.setSelectionRange(position, position);
    }

    updateValueAndCursor(newRawValue: string, oldLength: number, selectionStart: number): void {
        this.rawValue = newRawValue;
        const newLength = newRawValue.length;
        selectionStart = selectionStart - (oldLength - newLength);
        this.setCursorAt(selectionStart);
    }

    get canInputMoreNumbers(): boolean {
        const haventReachedMaxLength = !(this.rawValue.length >= this.htmlInputElement.maxLength && this.htmlInputElement.maxLength >= 0);
        const selectionStart = this.inputSelection.selectionStart;
        const selectionEnd = this.inputSelection.selectionEnd;
        const haveNumberSelected =
            selectionStart != selectionEnd && this.htmlInputElement.value.substring(selectionStart, selectionEnd).match(/\d/) ? true : false;
        const startWithZero = this.htmlInputElement.value.substring(0, 1) == "0";
        return haventReachedMaxLength || haveNumberSelected || startWithZero;
    }

    get inputSelection(): InputSelection {
        // Both are null on input types that do not support text selection.
        return {
            selectionStart: this.htmlInputElement.selectionStart ?? 0,
            selectionEnd: this.htmlInputElement.selectionEnd ?? 0,
        };
    }

    get rawValue(): string {
        return this.htmlInputElement && this.htmlInputElement.value;
    }

    set rawValue(value: string) {
        this._storedRawValue = value;

        if (this.htmlInputElement) {
            this.htmlInputElement.value = value;
        }
    }

    get storedRawValue(): string {
        return this._storedRawValue;
    }
}
