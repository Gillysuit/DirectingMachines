# Directing Machines: agent guide

This is the site for Directing Machines, dedicated to making good AI films.
It is a public repository on purpose: it shows how we build on Shopify
Hydrogen and Oxygen with coding agents. Write every change as if a
stranger will read it to learn from, because one will.

## Stack

- **Hydrogen 2026.10** (`@shopify/hydrogen`), the framework-agnostic library:
  a Storefront API client plus request handlers you compose yourself.
- **React Router 7** in framework mode (SSR, `loader`/`action`, typegen).
- **Oxygen** (Shopify's Workers runtime) in production, **MiniOxygen** locally.
  The server entry is `server.ts`; there is no Node server.
- **Tailwind CSS 4**, with design tokens in `app/tokens.css`.
- **TypeScript 5.9** in strict mode, GraphQL typed with `gql.tada`.
- **oxlint + oxfmt** for lint and format, **Playwright + axe** for end-to-end
  accessibility checks.

Until a store is linked, the app reads [mock.shop](https://mock.shop), a public
Storefront API with fictional catalogs. See "Store data" below.

## Commands

```sh
npm run dev           # Vite + MiniOxygen on http://localhost:5173
npm run check         # typecheck, lint, comment lint, format check, build
npm run test:e2e      # Playwright + axe against a local dev server
npm run format        # oxfmt, writes files
npm run build         # production Worker build into dist/
```

Run `npm run check` before every commit. CI runs the same script plus the
end-to-end suite on every pull request.

## Find context before you change things

1. Read this file, `package.json`, and the code that owns the behavior.
2. For any Shopify API or Hydrogen work, load the matching skill from
   `.agents/skills/` (mirrored in `.claude/skills/`). These are synced to the
   installed Hydrogen version, so trust them over memory or the web:

   | Surface                                | Skill                                                       |
   | -------------------------------------- | ----------------------------------------------------------- |
   | Storefront client, `gql`, caching      | `hydrogen-storefront-client`                                |
   | Request handlers, Shopify routes, CSP  | `hydrogen-request-handlers`, `hydrogen-routing`             |
   | Cart UI, drawer, metafields            | `hydrogen-cart-ui`, `hydrogen-cart-drawer`, `-metafields`   |
   | Variant pickers and add to cart        | `hydrogen-variant-form`                                     |
   | Collections, search, predictive search | `hydrogen-collection-browser`, `hydrogen-predictive-search` |
   | Analytics, images, money, Shop Pay     | the matching `hydrogen-*` skill                             |
   | Oxygen runtime, local HTTPS            | `hydrogen-oxygen`, `hydrogen-local-https`                   |
   | End-to-end verification                | `hydrogen-smoke-test`                                       |

3. After a Hydrogen upgrade, run `npx hydrogen skills sync` so the skills match
   the new version.

For anything else on the Shopify platform, use the
[Shopify AI Toolkit](https://shopify.dev/docs/apps/build/ai-toolkit).

## Architecture

| Path                          | Owns                                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------------- |
| `server.ts`                   | Oxygen fetch handler: request context, cache, `waitUntil`                                    |
| `app/root.tsx`                | Document shell, skip link, Shopify scripts, consent                                          |
| `app/routes.ts`               | Route table; route modules live in `app/routes/`                                             |
| `app/routes/*.tsx`            | One page each: its GraphQL query, `loader`, `meta`, component                                |
| `app/components/`             | Shared UI (header, drawers, cards)                                                           |
| `app/lib/`                    | Server and shared helpers: storefront client, session, cart                                  |
| `app/tokens.css`              | Design tokens, the only place for raw colors (stage shader and poster gradients mirror them) |
| `app/styles/`                 | CSS for one feature too big for utilities, such as `coming-soon.css`                         |
| `app/components/coming-soon/` | Coming-soon home: poster, chair, lazy WebGL keylight                                         |
| `app/app.css`                 | App-wide CSS the tokens do not own (drawer motion, scroll lock)                              |
| `e2e/`                        | Playwright specs; `accessibility.spec.ts` gates every page                                   |
| `lint-rules/`                 | Local oxlint JS plugin rules                                                                 |

Keep business logic runtime-neutral. Oxygen is a Workers runtime: no Node-only
APIs (`fs`, `path`, `Buffer` as a global) in `app/` or `server.ts`. Read secrets
from the Worker `env` through `app/lib/env.ts`, never `process.env`, and never
import them into anything the browser bundle can reach.

## Code conventions

- **Write for the next reader, who may be an agent.** Keep code that changes
  together in one place.
- **Don't add a name for a single use.** No constant, helper, type, or file that
  exists only to hold one call site. Extract on real reuse or a separate job.
- **Named exports.** Route modules are the exception, because React Router
  requires a default export. Lint enforces this.
- **Name files after what they export:** `CartDrawer.tsx` exports `CartDrawer`.
  No `index.ts` component files.
- **No `any`.** Use `unknown` and narrow it, or define the type. Data from
  `FormData`, URL params, and third-party APIs is `unknown` until validated.
- **Files stay small**, around 200 lines. Past that, split by responsibility.
- **Pin exact versions** in `package.json` and upgrade on purpose.
- **Comments are lint-enforced.** A `//` comment is a short label (40
  characters), not a sentence. The "why" goes in a JSDoc block of at most 12
  lines. The scaffold predates the rule, so `lint:comments` makes it an error
  only on files your branch touches. The debt can only shrink.
- **Style is the linter's job.** If oxlint, oxfmt, or `tsc` can check it, it
  belongs in config, not in review comments.

## Web platform first

Our Baseline target is **Baseline Widely available**. Newer features such as
`popover`, `<dialog closedby>`, scroll-driven animations, or anchor positioning
are welcome when they degrade cleanly or ship with a small feature-detected
fallback.

- **CSS over JS.** Media queries, `:has()`, `@starting-style`, transitions, and
  scroll snap before `useEffect`, `window.innerWidth`, or scroll handlers.
- **Native elements over custom widgets:** `<dialog>`, `<details>`, `<form>`,
  `<a>`, and `<button>`. Core flows (browse, search, add to cart, cart) must work
  before JavaScript loads. Drawers fall back to full pages (`/cart`, `/search`).
- **Strict CSP.** HTML responses carry a nonce-based Content Security Policy.
  Authored `<script>` tags take the nonce from `useNonce()`. New third-party
  origins are added on purpose, in one place, with a reason.
- **Raw HTML** (`dangerouslySetInnerHTML`) is only for staff-authored Shopify
  content such as product descriptions, with a lint-disable that says so.

## Motion and graphics

The coming-soon hero (`app/components/coming-soon/`) is the template for anything that
moves:

- **The poster is the product.** Server-render the content and a static
  CSS/SVG version first. That is what no-JS, no-WebGL, reduced-motion, and
  Save-Data visitors get, and it must look finished on its own.
- **WebGL is an enhancement.** Load it with `import()` on idle, render it at
  reduced resolution, and stop the loop when it is off screen, in a hidden tab,
  or paused. Handle `webglcontextlost`. Plain WebGL2 and a fragment shader beat
  a 3D library for backdrops; add one only when a scene needs real geometry.
- **Subtle, and CSS for characters.** Motion is slow and quiet: breathing,
  drifting haze, never flashing. Character motion is `transform` and `opacity`
  keyframes inside `@media (prefers-reduced-motion: no-preference)`. Scroll
  effects use `animation-timeline: view()` behind `@supports`, not listeners.
- **Pause control.** Anything that moves for more than 5 seconds gets a
  visible pause button that also freezes the shader clock (WCAG 2.2.2).
- **Decorative means hidden.** Canvas and scene SVGs are `aria-hidden`. The
  message lives in real text with a scrim behind it for contrast.
- **Original characters only.** The mascots are our own designs. Don't redraw
  another company's mascot, even renamed.

## Accessibility is a release requirement

Commercial sites, especially ones that sell online, are frequent targets of
accessibility lawsuits, and they are also simply used by people with
disabilities. We target **WCAG 2.2 AA** and
treat a failure as a bug that blocks the merge, not as polish.

- **Semantics first.** One `<h1>` per page, headings in order, landmarks
  (`header`, `nav`, `main`, `footer`), lists for lists, and buttons for actions
  and links for navigation.
- **Keyboard.** Everything works with a keyboard alone, in a logical order,
  with a visible `:focus-visible` ring. There are no keyboard traps, and closing
  a drawer returns focus to the control that opened it.
- **Names.** Every control has an accessible name. Icon-only buttons get
  `aria-label`, and form fields get a real `<label>`.
- **Images.** Use Shopify's `altText`. Decorative images get `alt=""`. Never
  write "image of".
- **Contrast.** Body text is at least 4.5:1 and large text and UI parts at least
  3:1. Never dim text with `opacity`; use a token that passes.
- **Targets.** Touch targets are at least 24x24 CSS px (WCAG 2.5.8) and 44x44
  where layout allows.
- **Motion.** Honor `prefers-reduced-motion` and use the `motion-safe:` variant
  for transitions. Anything that moves for more than 5 seconds gets a visible
  pause control (WCAG 2.2.2). Nothing flashes more than 3 times a second.
- **Live updates.** Cart totals and errors are announced through a polite live
  region, and errors are tied to their field with `aria-describedby`.
- **Zoom.** Layouts hold at 200% zoom and 320px width, with no horizontal scroll.

The checks run in this order: `jsx-a11y` lint rules on every save, axe on every
page in CI (`e2e/accessibility.spec.ts`), then a manual pass for any UI change.
That pass means a keyboard-only walk through the flow plus VoiceOver (macOS
Safari) or NVDA (Windows). Automated tools catch roughly a third of real
issues, so the manual pass is not optional. When you add a page, add it to the
axe spec.

## Store data

- With no `PRIVATE_STOREFRONT_API_TOKEN`, the app falls back to mock.shop. Set
  `PUBLIC_STORE_DOMAIN` to any host listed at <https://mock.shop/llms.txt> to
  build against another fictional catalog. Carts work, and checkout is mocked.
- To use the real store, run `npx shopify hydrogen link`, then
  `npx shopify hydrogen env pull`. On Oxygen, the linked storefront injects the
  environment for you.
- **Never automate a purchase or any mutation that can charge money** without
  explicit approval from the owner.

## Public-repo hygiene

- Never commit `.env`, tokens, customer data, order numbers, or anyone's
  personal email address. Commit email should be a GitHub `noreply` address.
- PR screenshots come from mock.shop or a development store, never from a real
  customer session.
- Keep third-party brands out of the repo. Don't add another company's logo,
  mascot, or trademark without written permission.

## Git and pull requests

- Use imperative commit messages ("add cart drawer", not "added cart drawer"),
  one logical change per commit.
- Branch from `main`. `main` is deployed to Oxygen on every push.
- Write PR descriptions with the `pr-description` skill
  (`.agents/skills/pr-description/`): a 1 to 2.5 sentence summary, terse
  bullets, and 2x screenshots for any UI change
  (`node scripts/pr-screenshots.mjs`).
- Don't deploy, push, force-push, or run destructive git commands unless the
  owner asks.

## Verify the behavior

A green build is not verification. For a runtime change, load the affected
route in `npm run dev` and exercise it. For a UI change, use it the way a person
would: mouse, keyboard only, a narrow mobile viewport, and with
`prefers-reduced-motion` turned on. Then run `npm run check` and
`npm run test:e2e`.
