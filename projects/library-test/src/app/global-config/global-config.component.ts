import { Component, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { CURRENCY_MASK_CONFIG, CurrencyMaskConfig, CurrencyMaskDirective } from "ng2-currency-mask";

const EURO_CONFIG: CurrencyMaskConfig = {
    align: "left",
    allowNegative: true,
    decimal: ",",
    precision: 2,
    prefix: "",
    suffix: " €",
    thousands: ".",
};

@Component({
    selector: "app-global-config",
    imports: [CurrencyMaskDirective, FormsModule],
    providers: [{ provide: CURRENCY_MASK_CONFIG, useValue: EURO_CONFIG }],
    template: `
        <label for="iptGlobalConfig">Global Config</label>
        <input currencyMask id="iptGlobalConfig" [(ngModel)]="value" />
        <output id="outGlobalConfig">{{ value() }}</output>
    `,
})
export class GlobalConfigComponent {
    protected readonly value = signal(10);
}
