---
name: commit-push
description: Commit and push changes in accordance with existing patterns.
disable-model-invocation: true
---

1. Before doing anything else, check the current branch. If it is `master`, never commit or push to it: after the checks in steps 2 and 3 pass, and before committing, create a new branch from the current state (`git switch -c <name>`). Choose a short, descriptive, English, kebab-case name based on the changes (e.g. `fixing-configuration-issues`), without asking the user to confirm it, and report it at the end. If the name already exists locally or on the remote, choose another one.
2. Run `npm run lint`, `npm test` (unit tests), `npm run build`, `npx ng build library-test` and `npm run e2e` (E2E tests), in this order (the demo app is built against `dist/`). Run the complete suites, without filtering tests or browsers. Only proceed if all of them succeed: if any command fails, including because it could not run (e.g. missing Playwright browsers or a busy port), do not create a branch, commit or push — report the failure and stop execution. Never skip, remove or change a test to get a commit through.
3. Check the copies that must stay in sync (see `AGENTS.md`): `README.md` and `LICENSE.md` in the root and in `projects/ng2-currency-mask`, and the version in both `package.json` files. If they differ, inform the user and stop execution.
4. Never commit `.claude/settings.local.json`.
5. The commit message must follow the established pattern: always brief, written in English, a single sentence starting with a capital letter and ending with a period, preferably opening with a gerund (e.g. `Fixing configuration issues.`).
6. The branch must be pushed to the remote repository after committing the changes. Create a remote branch with the same name if it does not already exist.
