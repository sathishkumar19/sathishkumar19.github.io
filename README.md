# sathishkumar19.github.io

Portfolio, resume and LinkedIn copy for **S. Sathish Kumar**, all generated from one YAML source.

- 🌐 Site: https://sathishkumar19.github.io/
- 📄 Resume: https://sathishkumar19.github.io/resume.pdf (A4, always 2 pages or fewer; CI enforces this)
- 💼 LinkedIn: https://www.linkedin.com/in/ssathishk/

## How it works

```
content/profile.yaml ─┐
content/projects/*    ├─► npm run build ─► dist/index.html   (GitHub Pages)
content/learnings/*  ─┘                 ├► dist/resume.pdf   (Playwright, 2-page check)
                                        └► build/linkedin.md (copy/paste per LinkedIn section)
```

1. Add or change content, either by hand or by running `/portfolio-update` in Claude Code with a project, GitHub link, learning or certification.
2. Open a pull request. The **Preview** workflow builds everything, fails if the resume exceeds 2 pages, and comments a report with the PDF and LinkedIn copy attached.
3. Merge the PR. **Deploy** publishes the site and resume to GitHub Pages.
4. Paste the updated sections from `linkedin.md` into LinkedIn.

## Local development

```bash
npm install
npm run build        # or: npm run build:site (skips the PDF)
npm run serve        # http://localhost:8080
```

## One-time setup

In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
