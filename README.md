# Directing Machines

Directing Machines is a site dedicated to making good AI films.

It's built on [Shopify Hydrogen](https://shopify.dev/docs/storefronts/headless/hydrogen)
2026.10 and React Router 7, and runs on Shopify's Oxygen edge runtime. The
repository is public so you can see how we work. Agents (Claude Code, Codex)
write most of the code, guided by [AGENTS.md](AGENTS.md). Lint, types, and an
accessibility suite gate every merge.

> **Not accepting pull requests.** See [CONTRIBUTING.md](CONTRIBUTING.md).
> Accessibility reports are always welcome.

## Run it

Requires Node.js 24 (see `.nvmrc`; 22.12+ also works).

```bash
npm install
npm run dev
```

With no `.env`, the app reads [mock.shop](https://mock.shop), a public Storefront
API with fictional catalogs, so it renders with no account or token. To point
at a different mock store, set `PUBLIC_STORE_DOMAIN` to any host listed at
[mock.shop/llms.txt](https://mock.shop/llms.txt).

To use a real store:

```bash
npx shopify hydrogen link       # skip if already linked
npx shopify hydrogen env pull   # writes the storefront's variables to .env
npm run dev
```

On Oxygen, a linked storefront injects `PUBLIC_STORE_DOMAIN`,
`PUBLIC_STOREFRONT_ID`, and `PRIVATE_STOREFRONT_API_TOKEN` for you.

Customer Account OAuth needs trusted local HTTPS: run `npm run dev:https` and
open <https://local.tryhydrogen.dev:5173>. See the `hydrogen-local-https` skill
for details.

## Scripts

| Script              | Does                                                          |
| ------------------- | ------------------------------------------------------------- |
| `npm run dev`       | Vite dev server with MiniOxygen                               |
| `npm run dev:https` | Same, with trusted local HTTPS for Customer Accounts          |
| `npm run check`     | Typecheck, lint, comment lint, format check, production build |
| `npm run test:e2e`  | Playwright + axe accessibility suite against a local server   |
| `npm run lint`      | oxlint, including `jsx-a11y` and React hooks rules            |
| `npm run format`    | oxfmt                                                         |
| `npm run typecheck` | React Router typegen, TypeScript, Hydrogen GraphQL validation |
| `npm run build`     | Production build for Oxygen                                   |
| `npm run preview`   | Build, then serve locally with MiniOxygen                     |

## How it ships

- **Every push** runs `.github/workflows/oxygen-deployment-*.yml`, which builds
  and deploys to Oxygen. Pushes to `main` go to production, and other branches
  get a preview deployment.
- **Every pull request** runs `.github/workflows/ci.yml`: `npm run check`, then
  the axe suite on desktop and mobile viewports. Neither CI job uses secrets.

## Accessibility

We target WCAG 2.2 AA. Lint catches what it can at edit time, axe checks every
page in CI, and UI changes get a manual keyboard and screen reader pass before
merge. The rules are in [AGENTS.md](AGENTS.md#accessibility-is-a-release-requirement).
If something on the site doesn't work for you,
[tell us](https://github.com/Gillysuit/DirectingMachines/issues/new?template=accessibility.yml).

## License

The code is MIT licensed. Parts of it come from Shopify's Hydrogen template; see
[LICENSE](LICENSE). The Directing Machines name, logo, mascot artwork, films,
and written content are not covered by the license.
