---
name: pr-description
description: >
  Write or update a pull request title and description for this repository.
  Use when opening a PR, editing a PR body, or summarizing a branch for review.
  Enforces a 1 to 2.5 sentence summary, terse bullets for major changes, and
  screenshots for every UI change.
---

# PR descriptions

A reviewer should get the whole PR in ten seconds. Use exactly this shape:

```markdown
<Summary: 1 to 2.5 sentences. What changed and why.>

- <major change, a few words>
- <major change, a few words>

## Screenshots

![<alt text>](./.pr-shots/home-desktop.png)
```

## Rules

- **Summary: 1 to 2.5 sentences.** That means at most two full sentences and a
  short clause. Lead with the outcome. Never open with "This PR".
- **Bullets for major changes only.** Use 2 to 6 of them, as fragments with as
  few words as possible. No filler ("adds", "updates the"), no file inventory,
  and nothing the summary already says. Put code names in `backticks`.
- **No other sections.** The exception is something a reviewer must act on,
  which gets one extra bullet prefixed **Breaking:**, **Action:**, or **Gap:**.
- **Screenshots for every UI change.** That covers anything that changes what
  people see: layout, styling, copy, imagery, or motion. A change only a
  screen reader notices, such as an `aria-label` fix, gets a bullet instead. Show the new state on desktop and on
  mobile, plus before and after when existing UI changes.
  - Capture at full resolution (2x) from the running app. Never use the
    browser tool's preview screenshots, which come out blurry.
  - Use mock.shop or development-store data only, never a real customer
    session.
  - Alt text says what the shot shows.
  - Backend-only PRs skip the section.
- **Title:** imperative and 60 characters at most, with no `feat:` prefix.
- **Stacked PRs** end the summary with "Stacked on #N."
- Keep any attribution footer your own instructions require.

## Capture and attach screenshots

```bash
npm run dev
node scripts/pr-screenshots.mjs http://localhost:5173 .pr-shots / /collections/men
```

This writes `<page>-desktop.png` and `<page>-mobile.png` (home is `home`) at
2x into `.pr-shots/`, which git ignores. For "before" shots, check out the base
branch in a second worktree, run it on another port, and pass a different
output folder.

Reference each image in the body as `![alt](./.pr-shots/home-desktop.png)`,
then upload them with gh 2.104 or newer, which rewrites the paths:

```bash
gh pr create --title "..." --body-file body.md \
  --attach './.pr-shots/home-desktop.png#Home on desktop' \
  --attach './.pr-shots/home-mobile.png#Home on mobile'
```

`gh pr edit <number> --body-file body.md --attach ...` works the same way for an
existing PR.

## Example

```markdown
Turns the home page into a coming-soon card: one WebGL keylight on a
director's chair with a sleeping agent. It all works without WebGL,
JavaScript, or motion.

- Lazy WebGL2 shader, 1.8 kB gzipped, pauses off screen
- CSS/SVG poster fallback
- Pause control (WCAG 2.2.2)
- Home product sections removed

## Screenshots

![Coming-soon page on desktop](./.pr-shots/home-desktop.png)
![Coming-soon page on mobile](./.pr-shots/home-mobile.png)
```

Too long: a "How it's built" essay, a verification checklist that restates
CI, or a bullet per file.
