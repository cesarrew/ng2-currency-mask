# AGENTS.md

Guidance for coding agents working in this repository.

## Project

`ng2-currency-mask` is an Angular directive (`currencyMask`) that masks an input as currency while the model stays a `number` (`$ 25.63` on screen, `25.63` in the model). It is published to npm as a library.

The workspace runs on Angular 22 and has two projects: `projects/ng2-currency-mask` (the library) and `projects/library-test` (a zoneless, standalone demo app covering `ngModel`, `formControl`, `FormArray` and Angular Material, which is also the app under test of the E2E suite in `e2e/`).

**The published library must keep working in Angular 21+ applications.** Do not use APIs introduced after Angular 21 in the library, and keep the output in partial compilation mode. The workspace only tests against 22; to check 21, `npm pack` the `dist` folder and install it in an Angular 21 app.

## Commands

Node `^22.22.3`, `^24.15.0` or `>=26` is required (`.tool-versions` pins one).

```sh
npm install
npm run build                       # builds the library to dist/ng2-currency-mask
npm run watch                       # rebuilds the library on change (development config)
npm start                           # demo app
npx ng build library-test           # demo app production build
npm run lint                        # both projects
npm test                            # library tests (Vitest, jsdom), single run
npm run e2e                         # builds the library and runs the E2E tests (Playwright)
npm run e2e -- --test-project=firefox   # a single browser (`--project` is ignored by `ng e2e`); also --grep "should submit"
npx playwright install chromium firefox webkit   # once, downloads the browsers
npx ng test ng2-currency-mask       # tests in watch mode
npx ng test ng2-currency-mask --watch=false --filter "validates min"   # single test
```

- The demo app imports `ng2-currency-mask` through the `paths` entry in `tsconfig.json`, which points at `dist/`, not at the sources. Build the library before serving the app; to iterate, run `npm run watch` next to `npm start`.
- jsdom does not reproduce real typing, caret movement or the clipboard. Editing behavior is tested by the E2E suite (see "Tests").
- `npm run e2e` starts the dev server itself (`ng e2e`, through `playwright-ng-schematics`).
- The library is built by `@angular/build:library` (there is no `ng-package.json`): the entry point comes from `exports` in the library's `package.json`.

## Library architecture

Input handling is split into layers, each wrapping the next:

1. `currency-mask.directive.ts`: standalone `ControlValueAccessor` and `Validator` (`min`/`max`). Binds the DOM events through `host` and merges the options. `inputHandler` is created lazily, because forms directives may call the accessor before `ngOnInit`. `CurrencyMaskModule` only re-exports it, for NgModule apps.
2. `input.handler.ts`: translates each event into an edit and calls `onModelChange`. Every editing path returns early on `readOnly` inputs.
3. `input.service.ts`: masking logic (`applyMask`, `clearMask`, add/remove digit, sign, cursor bounds). The `value` getter/setter converts between the masked string and the number.
4. `input.manager.ts`: the only DOM access for value and selection.

There are two separate input pipelines, chosen by `isChromeAndroid()` (user agent sniffing) because Chrome on Android does not report usable key codes:

- Elsewhere: `keydown` (backspace/delete), `keypress` (characters and sign), `keyup`, `cut`, `paste`. `preventDefault()` is called and the value is rewritten by hand.
- Chrome on Android: only `input` (plus `click` and `blur`). the browser edits the field and `InputService.applyNativeEdit` masks the result again, using `inputType` and `storedRawValue` (the last value written through the `InputManager.rawValue` setter) to treat the deletion of a separator or of a zero value. Typing, deleting over a selection, cutting and pasting all go through it. A click without selection sends the cursor to the end.

Apps may be zoneless: a model change made outside an event handler (the `cut`/`paste` timeouts) relies on the `markForCheck()` in `registerOnChange`.

A change to editing behavior usually has to be made and checked in both.

Options come from the built-in defaults in the directive, or from the `CURRENCY_MASK_CONFIG` provider, which **replaces** the defaults entirely (it must be a complete `CurrencyMaskConfig`). The `[options]` input is merged on top, and `ngDoCheck` picks up in-place mutations of it through a `KeyValueDiffer`.

The public API is whatever `src/public-api.ts` exports: the config, the directive and the module.

## Tests

### Where Each Scenario Goes

A scenario is tested in exactly one place. Do not repeat in one suite what the other already asserts.

| Vitest (`projects/ng2-currency-mask/src/lib/*.spec.ts`)        | Playwright (`e2e/`)                                              |
| -------------------------------------------------------------- | ---------------------------------------------------------------- |
| What can be observed without a user: formatting of the model, options and global config, forms bindings, `min`/`max` | What needs a real browser: typing, deleting, sign, caret, selection, clipboard, `readonly`, `maxlength`, touched, submit, Angular Material |

Changes to editing behavior are covered by Playwright, whose `mobile-chrome` project exercises the Chrome on Android pipeline. Do not simulate typing in Vitest with synthetic events.

### BDD Scenarios

Both suites follow the BDD Given / When / Then structure, expressed through the test tree. Names are written in English.

| BDD   | Vitest / Playwright                                   | Naming                                       |
| ----- | ----------------------------------------------------- | -------------------------------------------- |
| Given | top-level `describe` + `beforeEach`                   | subject (`"CurrencyMaskDirective validation"`, `"Clipboard"`) |
| When  | nested `describe`                                     | starts with `when` (`"when pressing minus"`) |
| Then  | `it` / `test`                                         | starts with `should` or `should not`         |

- One top-level `describe` per spec file.
- Every `it`/`test` is inside a `when ...` block, never directly under the top-level one.
- A detail that distinguishes scenarios goes after `should`: `should empty the field with Delete`.
- Do not add `// given`, `// when`, `// then` comments; the names already carry that structure.

### E2E

- Specs: `e2e/tests/<domain>/<feature>.spec.ts` (domains: `editing`, `integration`).
- Shared helpers: `e2e/fixtures/shared/`. There is no backend, so there are no route mocks.
- Scenarios needing a new field go in `projects/library-test/src/app/scenarios/`. Elements are identified by prefixed IDs (`ipt`, `out`, `txt`); buttons by `getByRole`.
- `playwright.config.ts` runs `chrome`, `firefox` and `safari` (WebKit), plus `mobile-chrome` and `mobile-safari`. These are emulations: check mobile keyboard behavior on a real device too.
- Rely on web-first assertions (`expect(...).toHaveValue()`); never use `waitForTimeout`. Wait for the field to show its new value before placing the caret.
- Branch on browser differences with `test.skip` (the scenario does not apply) and give the reason.

### Known Bugs and Limitations

A test for behavior the library gets wrong asserts the correct behavior and is marked with `it.fails` / `test.fail`, with a comment or description starting with `Known bug` or `Known limitation`. When fixing one, remove the mark.

## Conventions

- Formatting is enforced by ESLint through Prettier: 4 spaces, 160 columns, double quotes.
- `README.md` and `projects/ng2-currency-mask/README.md` are identical copies (the second ships with the package); update both. The same applies to `LICENSE.md`.
- The version is declared in both the root `package.json` and `projects/ng2-currency-mask/package.json`; bump them together. The latter also holds the published `peerDependencies`.

Apply the conventions below to new and modified code. Do not reorder or rewrite untouched code only to comply with them, and never rename or hide a member of the library's public API because of them.

### TypeScript

- TypeScript is `strict` (and `strictTemplates`), but with `strictNullChecks` and `strictPropertyInitialization` turned off.
- Prefer type inference when the type is obvious.
- Avoid `any`; use `unknown` when the type is uncertain.

### Angular

- Use standalone components and directives. `CurrencyMaskModule` exists only for backward compatibility.
- Do not set `standalone: true` in decorators; it is the default.
- Use `inject()` instead of constructor injection.
- Do not use `@HostBinding` or `@HostListener`; use the `host` object of the decorator.
- In `library-test`, use signals for state, `computed()` for derived state, and `input()`/`output()` instead of decorators. The library's inputs still use `@Input()`: changing them to signal inputs changes its public API, so only do it when asked.

### Templates

- Use native control flow (`@if`, `@for`, `@switch`).
- Use `class` and `style` bindings instead of `ngClass` and `ngStyle`.
- Titles and field labels use title case (capitalize each word, except articles and prepositions).

Order the attributes of an element as follows, alphabetically within each group:

1. Template variables.
2. Directives (with or without a value).
3. Input template variables (`let-`).
4. Input attributes.
5. Output attributes.

An element with many attributes may have one per line:

```html
<input
    #iptValue
    currencyMask
    matInput
    [max]="max"
    [(ngModel)]="value"
    [options]="options"
    (blur)="onBlur()" />
```

### Access modifiers

- `private` for members used only inside the class, `protected` for members also used by its template, `public` for members used from outside.
- Members created with `input()`, `model()`, `output()` and `viewChild()` are never `private`.
- Use `readonly` for attributes that do not change after initialization, including injected ones.

### Member ordering

Applies to every class. Within each group, order members alphabetically, and move a renamed member to the position of its new name.

1. All attributes come before any method.
2. Injected attributes (`inject()`) come first, separated from the others by a blank line.
3. Then order by access modifier: `public`, `protected`, `private`. The same applies to methods.
4. Lifecycle hooks come before the other public methods, in execution order.
5. Put a blank line before and after multiline attribute declarations, and none between single-line ones.

Also sort alphabetically the items of `imports` arrays, CSS classes in `class` attributes and rules in `style` attributes.
