import { NgModule } from "@angular/core";
import { CurrencyMaskDirective } from "./currency-mask.directive";

@NgModule({
    imports: [CurrencyMaskDirective],
    exports: [CurrencyMaskDirective],
})
export class CurrencyMaskModule {}
