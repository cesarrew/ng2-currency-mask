import { CurrencyMaskConfig } from "./currency-mask.config";
import { InputService } from "./input.service";

export class InputHandler {
    private inputService: InputService;
    // No-ops until a forms directive registers its callbacks, which never happens without ngModel or formControl.
    private onModelChange: (value: number) => void = () => {};
    private onModelTouched: () => void = () => {};
    private htmlInputElement: HTMLInputElement;

    constructor(htmlInputElement: HTMLInputElement, options: CurrencyMaskConfig) {
        this.inputService = new InputService(htmlInputElement, options);
        this.htmlInputElement = htmlInputElement;
    }

    handleClick(chromeAndroid: boolean): void {
        const selectionRangeLength = Math.abs(this.inputService.inputSelection.selectionEnd - this.inputService.inputSelection.selectionStart);

        //if there is no selection and the value is not null, the cursor position will be fixed. if the browser is chrome on android, the cursor will go to the end of the number.
        if (selectionRangeLength == 0 && !isNaN(this.inputService.value)) {
            this.inputService.fixCursorPosition(chromeAndroid);
        }
    }

    handleCut(): void {
        if (this.isReadOnly()) {
            return;
        }

        setTimeout(() => {
            this.inputService.updateFieldValue();
            this.setValue(this.inputService.value);
            this.onModelChange(this.inputService.value);
        }, 0);
    }

    handleInput(event: Event): void {
        if (this.isReadOnly()) {
            return;
        }

        const cursorPosition = this.inputService.applyNativeEdit((event as InputEvent).inputType);
        const inputElement = event.target as HTMLInputElement;

        // Chrome on Android may move the cursor after the event, so it is placed again on the next tick.
        setTimeout(() => inputElement.setSelectionRange(cursorPosition, cursorPosition), 0);
        this.onModelChange(this.inputService.value);
    }

    handleKeydown(event: KeyboardEvent): void {
        if (this.isReadOnly()) {
            return;
        }

        const keyCode = event.which || event.charCode || event.keyCode;

        if (keyCode == 8 || keyCode == 46 || keyCode == 63272) {
            event.preventDefault();
            const selectionRangeLength = Math.abs(this.inputService.inputSelection.selectionEnd - this.inputService.inputSelection.selectionStart);

            if (selectionRangeLength == this.inputService.rawValue.length || this.inputService.value == 0) {
                this.setValue(null);
                this.onModelChange(this.inputService.value);
            }

            if (selectionRangeLength == 0 && !isNaN(this.inputService.value)) {
                this.inputService.removeNumber(keyCode);
                this.onModelChange(this.inputService.value);
            }

            if ((keyCode === 8 || keyCode === 46) && selectionRangeLength != 0 && !isNaN(this.inputService.value)) {
                this.inputService.removeNumber(keyCode);
                this.onModelChange(this.inputService.value);
            }
        }
    }

    handleKeypress(event: KeyboardEvent): void {
        if (this.isReadOnly()) {
            return;
        }

        const keyCode = event.which || event.charCode || event.keyCode;

        if (keyCode == undefined || [9, 13].indexOf(keyCode) != -1 || this.isArrowEndHomeKeyInFirefox(event)) {
            return;
        }

        switch (keyCode) {
            case 43:
                this.inputService.changeToPositive();
                break;
            case 45:
                this.inputService.changeToNegative();
                break;
            default:
                if (this.inputService.canInputMoreNumbers && (this.inputService.value != null || String.fromCharCode(keyCode).match(/\d/) != null)) {
                    this.inputService.addNumber(keyCode);
                }
        }

        event.preventDefault();
        this.onModelChange(this.inputService.value);
    }

    handleKeyup(): void {
        this.inputService.fixCursorPosition();
    }

    handlePaste(): void {
        if (this.isReadOnly()) {
            return;
        }

        setTimeout(() => {
            this.inputService.updateFieldValue();
            this.setValue(this.inputService.value);
            this.onModelChange(this.inputService.value);
        }, 1);
    }

    updateOptions(options: CurrencyMaskConfig): void {
        this.inputService.updateOptions(options);
    }

    getOnModelChange(): (value: number) => void {
        return this.onModelChange;
    }

    setOnModelChange(callbackFunction: (value: number) => void): void {
        this.onModelChange = callbackFunction;
    }

    getOnModelTouched(): () => void {
        return this.onModelTouched;
    }

    setOnModelTouched(callbackFunction: () => void) {
        this.onModelTouched = callbackFunction;
    }

    setValue(value: number): void {
        this.inputService.value = value;
    }

    private isArrowEndHomeKeyInFirefox(event: KeyboardEvent) {
        if ([35, 36, 37, 38, 39, 40].indexOf(event.keyCode) != -1 && (event.charCode == undefined || event.charCode == 0)) {
            return true;
        }

        return false;
    }

    private isReadOnly() {
        return this.htmlInputElement && this.htmlInputElement.readOnly;
    }
}
