import { Component, inject } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { CurrencyMaskModule } from "ng2-currency-mask";
import { ScenariosComponent } from "./scenarios/scenarios.component";

@Component({
    selector: "app-root",
    imports: [CurrencyMaskModule, FormsModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule, ScenariosComponent],
    templateUrl: "./app.component.html",
})
export class AppComponent {
    private formBuilder = inject(FormBuilder);

    angularMaterialExample = 60;
    formControlExample = new FormControl(20);
    formGroupExample = this.formBuilder.group({
        formArrayExample: this.formBuilder.array([this.formBuilder.control(30), this.formBuilder.control(40), this.formBuilder.control(50)]),
    });
    ngModelExample = 10;

    get formArrayExample() {
        return this.formGroupExample.get("formArrayExample") as FormArray;
    }
}
