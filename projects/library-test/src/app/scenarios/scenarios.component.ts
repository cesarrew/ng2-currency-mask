import { Component, signal } from "@angular/core";
import { FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { CurrencyMaskDirective } from "ng2-currency-mask";
import { GlobalConfigComponent } from "../global-config/global-config.component";

@Component({
    selector: "app-scenarios",
    imports: [CurrencyMaskDirective, FormsModule, GlobalConfigComponent, ReactiveFormsModule],
    templateUrl: "./scenarios.component.html",
})
export class ScenariosComponent {
    protected readonly dynamicOptions = signal({ prefix: "$ ", thousands: ",", decimal: "." });
    protected readonly dynamicValue = signal(1234.56);
    protected readonly maxLengthValue = signal<number>(null);
    protected readonly noDecimalsOptions = { precision: 0, prefix: "", suffix: " pts" };
    protected readonly noDecimalsValue = signal(1500);
    protected readonly positiveOptions = { allowNegative: false };
    protected readonly positiveValue = signal(5);
    protected readonly rangeControl = new FormControl(50);
    protected readonly readOnlyValue = signal(42);
    protected readonly submitCount = signal(0);
    protected readonly submitValue = signal(1);
    protected readonly toggleControl = new FormControl({ value: 15, disabled: true });

    protected onSetDynamicValue(): void {
        this.dynamicValue.set(99.9);
    }

    protected onSubmit(): void {
        this.submitCount.update((count) => count + 1);
    }

    protected onSwitchCurrency(): void {
        this.dynamicOptions.set({ prefix: "R$ ", thousands: ".", decimal: "," });
    }

    protected onToggleDisabled(): void {
        if (this.toggleControl.disabled) {
            this.toggleControl.enable();
        } else {
            this.toggleControl.disable();
        }
    }
}
