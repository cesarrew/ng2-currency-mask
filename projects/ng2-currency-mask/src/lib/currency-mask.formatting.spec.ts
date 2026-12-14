import { Component, signal } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { CURRENCY_MASK_CONFIG, CurrencyMaskConfig } from "./currency-mask.config";
import { CurrencyMaskDirective } from "./currency-mask.directive";

@Component({
    imports: [CurrencyMaskDirective, ReactiveFormsModule],
    template: `<input currencyMask [formControl]="control" [options]="options()" />{{ revision() }}`,
})
class HostComponent {
    control = new FormControl<number>(null);
    readonly options = signal<Partial<CurrencyMaskConfig>>({});
    readonly revision = signal(0);
}

describe("CurrencyMaskDirective formatting", () => {
    let fixture: ComponentFixture<HostComponent>;

    async function render(value: number, options: Partial<CurrencyMaskConfig> = {}): Promise<HTMLInputElement> {
        fixture = TestBed.createComponent(HostComponent);
        fixture.componentInstance.options.set(options);
        fixture.componentInstance.control.setValue(value);
        await fixture.whenStable();
        return fixture.nativeElement.querySelector("input");
    }

    describe("when rendering with the default options", () => {
        it.each([
            [0, "$ 0.00"],
            [0.05, "$ 0.05"],
            [20, "$ 20.00"],
            [1234567.89, "$ 1,234,567.89"],
            [-5, "-$ 5.00"],
            [-0.001, "$ 0.00"],
            [null, ""],
            [undefined, ""],
        ])("should display %s as '%s'", async (value, expected) => {
            expect((await render(value)).value).toBe(expected);
        });

        it("should align the text to the right", async () => {
            expect((await render(1)).style.textAlign).toBe("right");
        });

        it("should not change a model with more decimals than displayed", async () => {
            const input = await render(2.999);

            expect(input.value).toBe("$ 3.00");
            expect(fixture.componentInstance.control.value).toBe(2.999);
        });
    });

    describe("when rendering with custom options", () => {
        it.each<[string, Partial<CurrencyMaskConfig>, string]>([
            ["prefix and separators", { prefix: "R$ ", thousands: ".", decimal: "," }, "R$ 1.234,50"],
            ["suffix", { prefix: "", suffix: " %" }, "1,234.50 %"],
            ["no decimals", { precision: 0 }, "$ 1,235"],
            ["three decimals", { precision: 3 }, "$ 1,234.500"],
            ["no thousands separator", { thousands: "" }, "$ 1234.50"],
            ["space as thousands separator", { thousands: " " }, "$ 1 234.50"],
        ])("should apply the %s", async (_name, options, expected) => {
            expect((await render(1234.5, options)).value).toBe(expected);
        });

        it("should apply the alignment", async () => {
            expect((await render(1, { align: "center" })).style.textAlign).toBe("center");
        });

        it("should not display the sign when negative values are not allowed", async () => {
            expect((await render(-5, { allowNegative: false })).value).toBe("$ 5.00");
        });
    });

    describe("when a global config is provided", () => {
        beforeEach(() => {
            const config: CurrencyMaskConfig = { align: "left", allowNegative: true, decimal: ",", precision: 1, prefix: "", suffix: " €", thousands: "." };
            TestBed.configureTestingModule({ providers: [{ provide: CURRENCY_MASK_CONFIG, useValue: config }] });
        });

        it("should replace the default options", async () => {
            const input = await render(1234.5);

            expect(input.value).toBe("1.234,5 €");
            expect(input.style.textAlign).toBe("left");
        });

        it("should be overridden by the options of the field", async () => {
            expect((await render(1234.5, { suffix: " EUR" })).value).toBe("1.234,5 EUR");
        });
    });

    describe("when the options change after rendering", () => {
        let input: HTMLInputElement;

        beforeEach(async () => {
            input = await render(1234.5, { prefix: "$ " });
        });

        it("should reformat the value with a new options object", async () => {
            fixture.componentInstance.options.set({ prefix: "R$ ", thousands: ".", decimal: ",", align: "left" });
            await fixture.whenStable();

            expect(input.value).toBe("R$ 1.234,50");
            expect(input.style.textAlign).toBe("left");
            expect(fixture.componentInstance.control.value).toBe(1234.5);
        });

        it("should reformat the value after the object is mutated", async () => {
            fixture.componentInstance.options().prefix = "US$ ";
            // Refreshes the view, so that the directive checks the same object again.
            fixture.componentInstance.revision.set(1);
            await fixture.whenStable();

            expect(input.value).toBe("US$ 1,234.50");
        });
    });
});
