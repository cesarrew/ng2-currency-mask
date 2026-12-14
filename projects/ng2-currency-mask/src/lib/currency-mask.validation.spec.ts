import { Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { CurrencyMaskDirective } from "./currency-mask.directive";

@Component({
    imports: [CurrencyMaskDirective, ReactiveFormsModule],
    template: `<input currencyMask [formControl]="control" [max]="max()" [min]="min" />`,
})
class HostComponent {
    control = new FormControl<number>(20);
    readonly max = signal<number | string>("100.75");
    min = "10";
}

describe("CurrencyMaskDirective validation", () => {
    let control: FormControl<number>;
    let fixture: ComponentFixture<HostComponent>;

    beforeEach(async () => {
        fixture = TestBed.createComponent(HostComponent);
        control = fixture.componentInstance.control;
        await fixture.whenStable();
    });

    describe("when the value is within the limits", () => {
        it.each([10, 20, 100.75])("should not report errors for %s", (value) => {
            control.setValue(value);

            expect(control.errors).toBeNull();
        });
    });

    describe("when the value is outside the limits", () => {
        it.each([
            [9.99, { min: true }],
            [-1, { min: true }],
            [100.76, { max: true }],
        ])("should report the error of %s", (value, errors) => {
            control.setValue(value);

            expect(control.errors).toEqual(errors);
        });
    });

    describe("when the field is empty", () => {
        // Known bug: `null < min` is true in JavaScript, unlike Angular's `Validators.min`, which skips empty values.
        it.fails("should not report a min error", () => {
            control.setValue(null);

            expect(control.errors).toBeNull();
        });
    });

    describe("when the limits change", () => {
        // Known bug: the validator does not implement `registerOnValidatorChange`.
        it.fails("should validate the value again", async () => {
            fixture.componentInstance.max.set(15);
            await fixture.whenStable();

            expect(control.errors).toEqual({ max: true });
        });
    });
});
