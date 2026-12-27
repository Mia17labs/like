# How can I contribute?

<sub><b>English</b> · <a href="CONTRIBUTING.es.md">Español</a></sub>

<sub>Thank you for wanting to improve the project. These rules keep the code and documentation at the same quality level as the rest of the repository.</sub>

---

## 1. Local environment

<sub>Requirements: Node.js 20+ and npm.</sub>

```bash
cd react
npm ci
npm run dev
```

<sub>The app runs at **http://127.0.0.1:8902/**. In local mode (no `.env`), sign in with **`admin` / `admin`** and data is stored only in your browser.</sub>

<sub>If you are going to work with Supabase, copy `react/.env.example` to `react/.env` and add your own development credentials. **Never** include `.env`.</sub>

---

## 2. Testing

<sub>Run from `react/`:</sub>

```bash
sh scripts/gate-fast.sh
sh scripts/gate-full.sh
npm run test:coverage
```

- <sub>If you touch UI, run `npx playwright test --workers=4` and check desktop and 390 px. If you touch logic, add or update tests.</sub>
- <sub>Repo guards: `npm run check:docs`, `npm run check:repo`, `npm run check:size` and `npm run check:e2e` run inside both gates; keep docs links/commands real, no secrets or artifacts, files <= 30 KiB and e2e specs <= 35 tests.</sub>
- <sub>If you touch CSS, the new module must be inside `@layer base` (`npm run check:css` verifies it) and no new `!important` may slip in.</sub>
- <sub>Oracles are down-only: lowering a metric is a valid improvement; raising it fails. `--save` updates the baseline when a cleanup is accepted.</sub>

---

## 3. Code rules

- <sub>**Strict TypeScript:** no new `any` (`: any`, `as any`, `any[]`, `?: any`). Use `unknown`, generics or real interfaces.</sub>
- <sub>**No unsafe HTML:** `innerHTML`, `eval`, `new Function` and inline `onclick` attributes are forbidden. Dynamic HTML is escaped with `esc()` / `termEsc()`.</sub>
- <sub>**Events:** use `data-act` + delegation from `src/lib/events.ts`. If you add a new act, include it in `src/lib/actNames.ts` or the gate will fail.</sub>
- <sub>**Network:** only through `fetchWithTimeout` / `fetchJson` / wrappers in `src/lib/`. No loose `fetch` calls.</sub>
- <sub>**State:** one single state `S` in `src/core/state` and slices in `src/store/slices/`. Do not create parallel state.</sub>
- <sub>**DOM and styles:** show and hide with `hidden`, not `style.display`. No inline `style=""` in JSX; use classes or `data-dyn` + `dynStyles()`.</sub>
- <sub>**React-managed DOM:** do not mix imperative manipulation with nodes rendered by React.</sub>
- <sub>**Cleanup:** every timer, listener, observer, `AbortController`, object URL or polling loop must have an owner and be cleaned up.</sub>
- <sub>**Accessibility (WCAG 2.2 AA):** every field needs a `<label htmlFor>` or `aria-label`; no interactive element inside another interactive element; visible focus; sufficient contrast; decorative icons use `aria-hidden="true"`.</sub>
- <sub>**CSS:** no `!important`; reuse existing tokens and patterns in `public/styles.css` and `public/css/`.</sub>
- <sub>**No import cycles** (`madge` must stay at 0) and no new globals.</sub>

---

## 4. Data and security

- <sub>**Real data or `N/D`.** The app must never invent metrics, businesses, phone numbers, reviews, percentages or forecasts. If there is no real source, show `N/D`.</sub>
- <sub>Do not add demo data to the code or to the app's initial state.</sub>
- <sub>Keep these files out of the repository: `.env`, keys, tokens, passwords, database dumps, backups, client data, `dist/` or `node_modules/`.</sub>
- <sub>Never paste secrets or real personal data into issues or logs.</sub>

---

## 5. Visible changes and documentation

- <sub>If the change is noticeable in the interface, update:</sub>
  - <sub>`react/src/lib/version.ts` (`APP_VERSION`, `0.MINOR.PATCH` scheme: patches 01 to 20, then the next minor).</sub>
  - <sub>`react/index.html` so `css/tail.css?v=` matches `APP_VERSION`.</sub>
- <sub>Keep documentation up to date: `README.md` and `README.es.md` when applicable.</sub>
- <sub>Link screenshots with relative paths and descriptive alt text. In the README, thumbnails go inside a collapsible group, grouped by orientation and linked to the full-size screenshot.</sub>
- <sub>If you add a module or tool, also add its local icon under `docs/icons/` when it appears in the README.</sub>

---

## 6. Issues and security

- <sub>For a bug, include: steps to reproduce, expected result, actual result, browser/version and console output when relevant. Never include secrets.</sub>
- <sub>For vulnerabilities or credential leaks, notify the maintainers privately; do not open a public issue with exploitable details.</sub>
- <sub>If you find real personal data in a screenshot or document, report it immediately so it can be removed.</sub>
