# Adding Design Collaboration to Your Project

## Step 1: Add the CLAUDE.md section

Copy the contents of `templates/CLAUDE-SECTION.md` and paste it at the end of your project's `CLAUDE.md` file. Then customize:

- Replace `PROJECT_NAME` with your project name
- Replace `REPO_URL` with your GitHub repo URL
- Replace `DEV_SERVER_PORT` with your local dev server port
- Replace `DEV_SERVER_START_CMD` with the command to start your dev server (e.g., `npm run dev`)
- Replace `LEAD_DEV_NAME` with the name your contributor knows you by
- Update the "Key design files" section with your project's actual style/component files

## Step 2: Add the directory structure

In your project root, create:

```bash
mkdir -p docs/proposals/assets/feedback
```

Copy these template files into your project:

```bash
cp templates/feedback-log.md      your-project/docs/feedback-log.md
cp templates/proposals/README.md   your-project/docs/proposals/README.md
touch your-project/docs/proposals/assets/feedback/.gitkeep
```

## Step 3: Prepare the .env.example

Make sure your project has a `.env.example` with all required environment variables (with empty/placeholder values). Contributors will copy this to `.env.local` and fill in credentials you send them.

## Step 4: Add contributor as GitHub collaborator

```bash
gh api repos/OWNER/REPO/collaborators/USERNAME -X PUT -f permission=push
```

## Step 5: Customize and send the onboarding doc

1. Copy `templates/onboarding.md`
2. Replace all `{{PLACEHOLDERS}}` with your project's details
3. Send it to your contributor via email, WhatsApp, etc.
4. Send the required credentials separately (OAuth secrets, API keys) — never in the onboarding doc

## Step 6: Test the flow

Before sending to your contributor:

1. Clone your repo into a fresh directory
2. Follow the onboarding steps yourself
3. Verify the dev server starts and the app loads
4. Try the feedback and proposal workflows
5. Check that PRs are created correctly

## Optional: Setup script

Copy `scripts/contributor-setup.sh` into your project's `scripts/` directory and customize the variables at the top. This gives Mac/Linux contributors a one-line setup:

```bash
curl -fsSL https://raw.githubusercontent.com/OWNER/REPO/master/scripts/contributor-setup.sh | bash
```

Windows contributors should follow the onboarding doc instead (uses winget + PowerShell).
