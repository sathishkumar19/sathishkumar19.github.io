---
name: portfolio-update
description: Add a new project, GitHub repo link, learning/insight, certification, role or skill to Sathish's portfolio. Drafts professionally written entries for the website, resume PDF and LinkedIn, shows them for confirmation, then opens a pull request. Use whenever the user shares something to add to their portfolio, resume or LinkedIn.
---

# Portfolio update

The user shares something new: a project description, a GitHub link, a learning, a certification, or a change to a role or skill set. Turn it into polished content across three outputs. **Write nothing and push nothing until the user confirms the draft.**

## 1. Understand the input

Classify the input as one of these:

| Kind | Where it lives |
|---|---|
| Project / GitHub repo / case study | new `content/projects/<YYYY-MM>-<slug>.yaml` (schema: `content/projects/_template.yaml`) |
| Learning / insight / course / article | new `content/learnings/<YYYY-MM>-<slug>.yaml` (schema: `content/learnings/_template.yaml`) |
| Certification | append to `certifications:` in `content/profile.yaml` (add `year`, `url` if known; `badge`: togaf, gcp, azure, vmware, aws, or default) |
| New role / responsibilities / skills | edit `experience:`, `skill_groups:`, `tools:` or `linkedin:` in `content/profile.yaml` |

For a GitHub link, read the repo first: `curl -s https://api.github.com/repos/<owner>/<repo>` for description, topics and language, and `curl -s https://raw.githubusercontent.com/<owner>/<repo>/HEAD/README.md` for the README. Use only what is actually there.

If key facts are missing (what problem it solved, the user's role, the outcome, the date), ask in **one** short batch of questions. **Never invent metrics, client names, team sizes or results.** When no number exists, describe the outcome qualitatively.

## 2. Draft

Writing style, which matches the existing content:
- Lead with the outcome, then a strong verb (Architected, Delivered, Led, Built, Automated). Third person and no "I" on the resume and site; LinkedIn About and posts are first person.
- Bold 1–3 key technologies or outcomes per bullet with `**…**`. Don't bold whole sentences.
- Use US spelling. Keep bullets to 1–2 lines. Use 2–4 highlights per project.
- Use `{years}` instead of hard-coding years of experience.
- Pick tags that already exist in `profile.yaml` where possible, so the site's tags stay consistent.

Decide where the item goes:
- **Website:** always.
- **Resume PDF:** only if it's among the strongest evidence for the user's current target role (Senior/Principal Cloud, Platform or AI Architect). Set `resume: true` plus a one-line `resume_bullet`. Keep "Selected Projects" to 3 or fewer; if adding one pushes past 3, propose which to drop. Certifications appear on the resume automatically.
- **LinkedIn:** say which section(s) to update (Projects, Licenses & certifications, Skills, Featured, Experience) and write a `linkedin_post` draft: a hook line, 3–5 short lines or bullets, the link, and 3–5 hashtags, under 1,300 characters. If the item changes the headline or About, draft that edit too.

## 3. Confirm (mandatory)

Show the user:
1. The exact YAML to be added or changed (as a diff for `profile.yaml` edits).
2. A placement table: Website ✔ · Resume ✔/✘ (why) · LinkedIn sections + post.
3. The LinkedIn post draft.

Then ask with AskUserQuestion: **Publish as drafted**, **Edit first**, or **Cancel**. Apply any edits and re-confirm. Don't continue without an explicit yes.

## 4. Apply and build

```bash
git checkout main && git pull --ff-only
git checkout -b update/<slug>
# write the files
npm run build
```

`npm run build` must pass. If it fails:
- **Resume is over 2 pages:** propose specific trims to the user (set `resume: false` on the weakest bullets, shorten long bullets, drop a Selected Project) and rebuild after they agree. Never silently drop content.
- **LinkedIn limit exceeded:** shorten the named block.

Render the PDF pages and look at them before declaring success (`sips -s format png <page>.pdf --out <page>.png` after splitting with pdf-lib, or open `dist/resume.pdf`). Check that nothing awkward breaks across the page boundary.

## 5. Open the PR

```bash
git add content/ && git commit -m "Add <kind>: <title>"
git push -u origin update/<slug>
gh pr create --fill   # if gh isn't installed, print https://github.com/sathishkumar19/sathishkumar19.github.io/compare/update/<slug>?expand=1
```

The Preview workflow comments the page count and attaches the resume PDF and LinkedIn copy. **Merging the PR is the user's publish step.** Never push to `main` directly and never merge.

## 6. Hand-off

Tell the user:
- The PR link, and that merging deploys the site and resume.
- Exactly which LinkedIn sections to paste from `build/linkedin.md` (LinkedIn has no API for editing personal profiles, so this step is manual), plus the post draft ready to copy.
