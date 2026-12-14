import {
    ChangeDetectorRef,
    Directive,
    ElementRef,
    forwardRef,
    inject,
    Input,
    KeyValueDiffers,
    AfterViewInit,
    DoCheck,
    OnChanges,
    OnInit,
    SimpleChanges,
} from "@angular/core";
import { AbstractControl, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from "@angular/forms";
import { CurrencyMaskConfig, CURRENCY_MASK_CONFIG } from "./currency-mask.config";
import { InputHandler } from "./input.handler";

export const CURRENCYMASKDIRECTIVE_VALUE_ACCESSOR = {
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CurrencyMaskDirective),
    multi: true,
};

@Directive({
    selector: "[currencyMask]",
    providers: [CURRENCYMASKDIRECTIVE_VALUE_ACCESSOR, { provide: NG_VALIDATORS, useExisting: forwardRef(() => CurrencyMaskDirective), multi: true }],
    host: {
        "(blur)": "handleBlur()",
        "(click)": "handleClick()",
        "(cut)": "handleCut()",
        "(input)": "handleInput($event)",
        "(keydown)": "handleKeydown($event)",
        "(keypress)": "handleKeypress($event)",
        "(keyup)": "handleKeyup()",
        "(paste)": "handlePaste()",
    },
})
export class CurrencyMaskDirective implements AfterViewInit, ControlValueAccessor, DoCheck, OnChanges, OnInit, Validator {
    @Input() max: number | string;
    @Input() min: number | string;
    @Input() options: Partial<CurrencyMaskConfig> = {};

    optionsTemplate: CurrencyMaskConfig = inject(CURRENCY_MASK_CONFIG, { optional: true }) ?? {
        align: "right",
        allowNegative: true,
        decimal: ".",
        precision: 2,
        prefix: "$ ",
        suffix: "",
        thousands: ",",
    };

    private readonly changeDetectorRef = inject(ChangeDetectorRef);
    private readonly elementRef = inject<ElementRef<HTMLInputElement>>(ElementRef);
    private readonly keyValueDiffer = inject(KeyValueDiffers).find({}).create<string, unknown>();
    private _inputHandler: InputHandler;
    private onValidatorChange: () => void;

    // Created on demand: with standalone imports, the forms directives may call the
    // ControlValueAccessor methods before this directive's ngOnInit.
    get inputHandler(): InputHandler {
        this._inputHandler ??= new InputHandler(this.elementRef.nativeElement, { ...this.optionsTemplate, ...this.options });
        return this._inputHandler;
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes["max"] || changes["min"]) {
            this.onValidatorChange?.();
        }
    }

    ngOnInit() {
        this.inputHandler.updateOptions({ ...this.optionsTemplate, ...this.options });
    }

    ngAfterViewInit() {
        this.applyAlign();
    }

    ngDoCheck() {
        if (this.keyValueDiffer.diff(this.options as Record<string, unknown>)) {
            this.applyAlign();
            this.inputHandler.updateOptions({ ...this.optionsTemplate, ...this.options });
        }
    }

    handleBlur() {
        this.inputHandler.getOnModelTouched()();
    }

    handleClick() {
        this.inputHandler.handleClick(this.isChromeAndroid());
    }

    handleCut() {
        if (!this.isChromeAndroid()) {
            this.inputHandler.handleCut();
        }
    }

    handleInput(event: Event) {
        if (this.isChromeAndroid()) {
            this.inputHandler.handleInput(event);
        }
    }

    handleKeydown(event: KeyboardEvent) {
        if (!this.isChromeAndroid()) {
            this.inputHandler.handleKeydown(event);
        }
    }

    handleKeypress(event: KeyboardEvent) {
        if (!this.isChromeAndroid()) {
            this.inputHandler.handleKeypress(event);
        }
    }

    handleKeyup() {
        if (!this.isChromeAndroid()) {
            this.inputHandler.handleKeyup();
        }
    }

    handlePaste() {
        if (!this.isChromeAndroid()) {
            this.inputHandler.handlePaste();
        }
    }

    isChromeAndroid(): boolean {
        return /chrome/i.test(navigator.userAgent) && /android/i.test(navigator.userAgent);
    }

    registerOnChange(callbackFunction: (value: number) => void): void {
        this.inputHandler.setOnModelChange((value: number) => {
            callbackFunction(value);
            // Cut and paste update the model from a timeout, which does not schedule change detection in zoneless apps.
            this.changeDetectorRef.markForCheck();
        });
    }

    registerOnTouched(callbackFunction: () => void): void {
        this.inputHandler.setOnModelTouched(callbackFunction);
    }

    registerOnValidatorChange(callbackFunction: () => void): void {
        this.onValidatorChange = callbackFunction;
    }

    setDisabledState(value: boolean): void {
        this.elementRef.nativeElement.disabled = value;
    }

    validate(abstractControl: AbstractControl): ValidationErrors | null {
        const result: ValidationErrors = {};

        // As in Angular's own validators, an empty value is left to `required`.
        if (abstractControl.value == null || abstractControl.value === "") {
            return null;
        }

        if (abstractControl.value > this.max) {
            result["max"] = true;
        }

        if (abstractControl.value < this.min) {
            result["min"] = true;
        }

        return Object.keys(result).length ? result : null;
    }

    writeValue(value: number): void {
        this.inputHandler.setValue(value);
    }

    private applyAlign(): void {
        this.elementRef.nativeElement.style.textAlign = this.options.align || this.optionsTemplate.align;
    }
}
