# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Portfolio-as-code for S. Sathish Kumar. One YAML source generates three outputs:

| Output | Path | Published |
|---|---|---|
| Website | `dist/index.html` (+ assets) | GitHub Pages at https://sathishkumar19.github.io/ |
| Resume, A4, **max 2 pages** | `dist/resume.pdf` (printed from `dist/resume.html`) | Linked from the site |
| LinkedIn copy pack | `build/linkedin.md` | Pasted by hand (LinkedIn has no API for editing personal profiles) |

`dist/` and `build/` are generated and git-ignored. Never edit generated HTML; edit `content/` or `src/templates/`.

## Commands

```bash
npm install                 # first time; locally Playwright falls back to installed Google Chrome
npm run build               # full build; exits 1 if the resume is over 2 pages or LinkedIn limits are exceeded
npm run build:site          # skip the PDF (fast iteration on the website)
npm run serve               # preview dist/ at http://localhost:8080
```

There are no tests. `npm run build` is the check, and CI runs the same command.

## Architecture

- `content/profile.yaml` is the single source of truth: basics, summary, LinkedIn headline and About, skills, expertise cards, experience, certifications and education. `content/projects/*.yaml` and `content/learnings/*.yaml` hold one item per file. Files starting with `_` are templates and are skipped.
- `src/content.mjs` loads and validates the YAML, sorts items newest-first and computes `stats`. It also replaces `{years}` in every string with the years since `basics.career_start`, so never hard-code years of experience.
- `src/templates/{site,resume,linkedin}.mjs` are plain template-literal renderers. Text supports `**bold**` only (`md()` in `src/html.mjs` escapes HTML and then converts bold; `plain()` strips it for LinkedIn).
- `site.mjs` reuses the original hand-built site's class names, so `src/assets/style.css` and `script.js` drive the look and animations. New sections need CSS added to the end of `style.css`.
- **Resume fitting** (`src/build.mjs`): renders `resume.html` at density levels from `DENSITIES` in `resume.mjs`, prints with Playwright and counts pages with pdf-lib. It stops at the first level that fits in 2 pages and fails if none does. Fonts are bundled Inter (`@fontsource/inter` → `dist/fonts/`), so pagination is identical on macOS and in CI.
- Resume inclusion is controlled in content: an experience bullet `{ text, resume: false }` shows on the site only. Projects appear under "Selected Projects" only with `resume: true` (keep ≤3). Experience entries with no bullets render as compact one-liners ("early career").

## Update workflow

- New projects, GitHub links, learnings, certifications or role changes go through the `/portfolio-update` skill (`.claude/skills/portfolio-update/SKILL.md`): draft → user confirms → branch → `npm run build` → PR. Never commit to `main` directly or merge PRs; merging is the user's publish step.
- `.github/workflows/preview.yml` runs on PRs. It builds, enforces the limits, uploads the resume PDF and LinkedIn copy as artifacts, and comments `build/report.md`.
- `.github/workflows/deploy.yml` runs on push to `main` and monthly. It builds and deploys `dist/` to Pages (the repo's Pages source must be set to "GitHub Actions").

## Content rules

- Never invent metrics, clients, team sizes or outcomes. Use only facts the user has provided or that are already in `content/`.
- Use US spelling and outcome-first bullets with 1–3 bolded key terms. The resume and site are written in third person; the LinkedIn About and posts are first person.
- After any content change, view the rendered PDF pages, not just the page count. Check for awkward breaks at the page boundary and for overflow in the header line.
