# Design Collaboration Toolkit

A git-based design feedback and collaboration system powered by Claude Code. Enables non-technical design contributors to give visual feedback, experiment with design changes, and propose updates — all flowing through git PRs so the lead developer's Claude can review them directly.

## How it works

1. **Contributor** opens the project in Claude Code on their machine
2. Claude reads the project's CLAUDE.md and understands the design workflow
3. Contributor browses the local app, comments on pages, annotates screenshots with a pen, and experiments with design changes
4. Claude handles all git operations silently (branch, commit, push, PR)
5. **Lead developer's** Claude reviews the PRs with full context

## What's included

```
templates/
  CLAUDE-SECTION.md        # Paste this into your project's CLAUDE.md
  onboarding.md            # Customize and send to your contributor
  contributor-setup.md     # Detailed setup guide (Mac/Linux)
  feedback-log.md          # Empty feedback log (goes in your project)
  proposals/               # Directory structure for design proposals
    README.md
    assets/feedback/.gitkeep

scripts/
  contributor-setup.sh     # One-line bootstrap for Mac/Linux

install.md                 # Step-by-step instructions to add to your project
```

## Quick start

1. Read `install.md` for setup instructions
2. Customize `templates/onboarding.md` with your project details
3. Send the onboarding doc to your design contributor
4. They follow the steps and start giving feedback

## Requirements

- **Lead developer:** Any OS with Claude Code and git
- **Design contributor:** Windows (with Edge for pen annotation), Mac, or Linux
- **Contributor tools:** Git, Node.js, Docker Desktop, Claude Code
- **Project:** Any web app with a local dev server

## Workflow overview

```
Contributor's machine                    Lead developer
========================                 ========================
Browse local app
  |
Comment on pages -----> feedback PR ---> Claude reviews feedback
  |
Annotate with pen ----> screenshot PR -> Claude sees annotations
  |
Try design changes ---> design PR -----> Claude reviews code changes
  |
Create/test assets ---> asset PR ------> Claude reviews assets
```

## Supported feedback methods

| Method | How | Best for |
|--------|-----|----------|
| Text comments | Tell Claude what you think while browsing | Quick feedback, ideas |
| Pen annotations | Edge Ctrl+Shift+S, draw on screen, save | Pointing at specific elements |
| Design experiments | Describe changes, Claude edits code | Trying color/layout/spacing changes |
| Asset creation | Ask Claude to create SVGs, or provide your own files | Logos, icons, images |
