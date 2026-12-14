import { Component } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { CurrencyMaskDirective } from "./currency-mask.directive";
import { CurrencyMaskModule } from "./currency-mask.module";

@Component({
    // Forms modules are listed first on purpose: they must work before the directive is initialized.
    imports: [ReactiveFormsModule, FormsModule, CurrencyMaskDirective],
    template: `<input currencyMask [formControl]="control" min="0" max="100" [options]="options" /><span>{{ control.value }}</span>`,
})
class ReactiveHostComponent {
    control = new FormControl(20);
    options = { prefix: "R$ ", thousands: ".", decimal: "," };
}

@Component({
    imports: [CurrencyMaskModule, FormsModule],
    template: `<input currencyMask [(ngModel)]="value" /><span>{{ value }}</span>`,
})
class NgModelHostComponent {
    value = 1234.5;
}

function getInput(fixture: ComponentFixture<unknown>): HTMLInputElement {
    return fixture.nativeElement.querySelector("input");
}

function press(input: HTMLInputElement, type: "keydown" | "keypress", keyCode: number): void {
    input.setSelectionRange(input.value.length, input.value.length);
    input.dispatchEvent(new KeyboardEvent(type, { keyCode, which: keyCode, charCode: keyCode, cancelable: true } as KeyboardEventInit));
}

describe("CurrencyMaskDirective", () => {
    it("formats the value of a formControl with custom options", async () => {
        const fixture = TestBed.createComponent(ReactiveHostComponent);
        await fixture.whenStable();

        expect(getInput(fixture).value).toBe("R$ 20,00");
        expect(getInput(fixture).style.textAlign).toBe("right");
    });

    it("keeps the model numeric while typing and deleting", async () => {
        const fixture = TestBed.createComponent(ReactiveHostComponent);
        await fixture.whenStable();
        const input = getInput(fixture);
        const control = fixture.componentInstance.control;

        press(input, "keypress", "5".charCodeAt(0));
        expect(input.value).toBe("R$ 200,05");
        expect(control.value).toBe(200.05);
        expect(control.hasError("max")).toBe(true);

        press(input, "keydown", 8);
        expect(control.value).toBe(20);
        expect(control.errors).toBeNull();
    });

    it("validates min", async () => {
        const fixture = TestBed.createComponent(ReactiveHostComponent);
        fixture.componentInstance.control.setValue(-1);
        await fixture.whenStable();

        expect(fixture.componentInstance.control.hasError("min")).toBe(true);
    });

    it("works with ngModel through the NgModule", async () => {
        const fixture = TestBed.createComponent(NgModelHostComponent);
        await fixture.whenStable();

        expect(getInput(fixture).value).toBe("$ 1,234.50");
    });

    it("refreshes the view after a paste without zone.js", async () => {
        const fixture = TestBed.createComponent(ReactiveHostComponent);
        await fixture.whenStable();
        const input = getInput(fixture);

        input.dispatchEvent(new Event("paste"));
        input.value = "99";
        await new Promise((resolve) => setTimeout(resolve, 10));
        await fixture.whenStable();

        expect(fixture.componentInstance.control.value).toBe(0.99);
        expect(fixture.nativeElement.querySelector("span").textContent).toBe("0.99");
    });
});
