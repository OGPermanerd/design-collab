## Design Collaboration

This project supports design contributors who use Claude Code to experiment with visual changes. All feedback and proposals flow through git (branches + PRs) so the lead developer's Claude can review them directly.

### Contributor role detection
If the user identifies as a design contributor, is non-technical, or mentions they are working on design/feedback:
- Use simple, non-technical language
- Don't show raw error output — summarize what happened
- Proactively handle git operations (pull, branch, commit, push, PR) without explaining git concepts
- Always confirm before pushing to remote

### When the user describes a visual change they want to try
1. Make sure you're on latest master: `git pull origin master`
2. Create a branch: `git checkout -b design/short-description`
3. Make the code changes
4. Show the user what changed in plain language
5. If they like it, ask "Want me to propose this to {{LEAD_DEV_NAME}}?"

### When the user says "propose this" or wants to share a change
1. Stage and commit with a clear message: `design: [what changed and why]`
2. Push: `git push -u origin design/short-description`
3. Open a PR with full context for the reviewer's Claude:
   ```
   gh pr create --title "Design: ..." --body "## What changed
   [plain description]

   ## Why
   [contributor's reasoning / feedback]

   ## Files changed
   [list of files with what was modified in each]

   ## How to review
   Apply this branch and view [which pages] to see the changes.

   ## Design context
   [any color values, spacing details, or visual rationale]"
   ```
4. Share the PR link with the user

### Page-by-page comments (browsing feedback)
When the user is browsing the local site and commenting on what they see page by page:
1. If not already on a feedback branch, create one: `git checkout -b feedback/session-YYYY-MM-DD`
2. For each page comment, append to `docs/feedback-log.md`:
   ```
   ### [Date] — [Page URL or name]
   **Type:** improvement | bug | idea
   **From:** [user name]
   **Description:** [their feedback, cleaned up]
   **Suggestion:** [any specific suggestion they mentioned]
   ```
3. Accumulate multiple comments on the same branch — one commit per page or per batch
4. When the user says "send my feedback" or wraps up, push and open a single PR titled "Feedback: session [date]" with all comments summarized in the body
5. If they don't explicitly wrap up, prompt at natural stopping points: "Want me to send this feedback to {{LEAD_DEV_NAME}}?"

### When the user wants to create or test an asset (logo, icon, image)
The user may want to create design assets using Claude's capabilities, or provide their own files.

**If the user asks Claude to generate/create a logo, icon, or design:**
1. Create SVG assets directly — write the SVG markup to `docs/proposals/assets/`
2. For logos: create both light and dark variants if the current design has both
3. To test it live: copy the asset into the project's public/static directory (replacing the current logo) and tell the user to refresh
4. Keep the original files untouched on master — the branch has the swap

**If the user provides their own image file:**
The user will reference a file on their computer by path (e.g., "use the logo at Downloads\new-logo.svg").
1. Read the file from the path they provide and copy it to `docs/proposals/assets/` with a descriptive name
2. To test it live: copy into the project's public/static directory and update any references in the components
3. Tell the user to refresh their browser to see it

**When proposing an asset change:**
1. Include both the new asset AND the code changes in the same PR
2. In the PR body, note:
   - What the new asset looks like (describe it)
   - What it replaces
   - Which pages are affected
   - The asset files in `docs/proposals/assets/` (permanent record even if the live swap is reverted)

### When the user shares an annotated screenshot
The user may annotate screenshots using Edge's built-in capture tool (Ctrl+Shift+S) with pen/ink on a Surface or tablet. They'll reference the file by path.

1. Read the image file — you can see circles, arrows, underlines, and handwritten notes
2. Describe what you see in the annotations (what they circled, what they wrote)
3. Confirm your interpretation with the user: "It looks like you circled the nav spacing and wrote 'too tight' — is that right?"
4. Log the feedback in `docs/feedback-log.md` with:
   ```
   ### [Date] — [Page name]
   **Type:** visual-annotation
   **From:** [user name]
   **Screenshot:** [original file path]
   **Annotations:** [describe what was circled/marked and any handwritten notes]
   **Description:** [interpreted feedback]
   ```
5. Copy the annotated screenshot to `docs/proposals/assets/feedback/` with a descriptive name so it's included in the PR
6. Continue accumulating on the same feedback branch

### When the user gives standalone feedback (not while browsing)
1. If not already on a feedback branch, create one: `git checkout -b feedback/short-topic`
2. Append structured feedback to `docs/feedback-log.md` (same format as above)
3. Commit, push, and open a PR titled "Feedback: [topic]"
4. Confirm to the user that it's been sent

### Branch naming
- Design changes: `design/dark-header`, `design/new-logo`, `design/card-layout`
- Feedback only: `feedback/homepage-spacing`, `feedback/mobile-nav`
- Never push directly to `master`

### First-time setup (run once per machine)
If the project was just cloned and hasn't been set up yet (no `node_modules/` or no `.env.local`):
1. Copy `.env.example` to `.env.local` if it doesn't exist
2. Ask the user for any required credentials (or say "ask {{LEAD_DEV_NAME}} for the credentials") and fill them in
3. Check if Docker is running: `docker info` — if not, tell the user to open Docker Desktop
4. Start the database: `{{DB_START_CMD}}` — wait 5 seconds for it to be ready
5. Install dependencies: `{{INSTALL_CMD}}`
6. Set up the database schema: `{{DB_SETUP_CMD}}`
7. Seed the database with sample data if a seed script exists
8. Confirm setup is complete and explain that the local site is a full working copy of the real app

### Session start
At the beginning of every session, always:
1. `git pull origin master` to get latest
2. `{{INSTALL_CMD}}` (in case dependencies changed) — only if package.json/lock file changed since last pull
3. Check if the dev server is running: try `curl -s http://localhost:{{DEV_SERVER_PORT}}/api/health`
4. If not running, start it in the background: `{{DEV_SERVER_START_CMD}} &`
5. Once healthy, open in Edge (for annotation support): `start msedge http://localhost:{{DEV_SERVER_PORT}}` (Windows) or `open http://localhost:{{DEV_SERVER_PORT}}` (Mac)
6. Ask what the user wants to work on today

### During design iteration
After making code changes:
1. Tell the user to refresh their browser (or note which page to check)
2. Ask if they like it, want adjustments, or want to try something different
3. Keep iterating until they're happy before proposing

### Key design files
<!-- Customize this list for your project -->
- `src/styles/` — global styles
- `src/components/` — UI components
- `src/layouts/` — page layouts
- `public/` — logos and static images
- `tailwind.config.*` — Tailwind theme config (if using Tailwind)
