import { Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { CurrencyMaskDirective } from "./currency-mask.directive";
import { CurrencyMaskModule } from "./currency-mask.module";

@Component({
    // Forms modules are listed first on purpose: they must work before the directive is initialized.
    imports: [ReactiveFormsModule, CurrencyMaskDirective],
    template: `<input currencyMask [formControl]="control" />`,
})
class ReactiveHostComponent {
    control = new FormControl(20);
}

@Component({
    imports: [CurrencyMaskModule, FormsModule],
    template: `<input currencyMask [(ngModel)]="value" />`,
})
class NgModelHostComponent {
    readonly value = signal(1234.5);
}

describe("CurrencyMaskDirective forms integration", () => {
    function getInput(fixture: ComponentFixture<unknown>): HTMLInputElement {
        return fixture.nativeElement.querySelector("input");
    }

    describe("when bound to a formControl", () => {
        let control: FormControl<number>;
        let fixture: ComponentFixture<ReactiveHostComponent>;

        beforeEach(async () => {
            fixture = TestBed.createComponent(ReactiveHostComponent);
            control = fixture.componentInstance.control;
            await fixture.whenStable();
        });

        it("should display the value set by code", () => {
            control.setValue(7.5);

            expect(getInput(fixture).value).toBe("$ 7.50");
        });

        it("should empty the field on reset to null", () => {
            control.reset(null);

            expect(getInput(fixture).value).toBe("");
        });

        it("should follow the disabled state of the control", () => {
            control.disable();
            expect(getInput(fixture).disabled).toBe(true);

            control.enable();
            expect(getInput(fixture).disabled).toBe(false);
        });

        it("should not mark the control as dirty or touched on render", () => {
            expect(control.pristine).toBe(true);
            expect(control.untouched).toBe(true);
        });
    });

    describe("when bound with ngModel through the NgModule", () => {
        let fixture: ComponentFixture<NgModelHostComponent>;

        beforeEach(async () => {
            fixture = TestBed.createComponent(NgModelHostComponent);
            await fixture.whenStable();
        });

        it("should display the initial value", () => {
            expect(getInput(fixture).value).toBe("$ 1,234.50");
        });

        it("should display the new value when the model changes", async () => {
            fixture.componentInstance.value.set(-2);
            await fixture.whenStable();

            expect(getInput(fixture).value).toBe("-$ 2.00");
        });
    });
});
