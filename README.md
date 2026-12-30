<div align="center">

<img src="assets/logo.png" alt="DevHub logo" width="120" />

# DevHub

[![CI](https://github.com/DarkWizardCK-24/DevHub/actions/workflows/ci.yml/badge.svg)](https://github.com/DarkWizardCK-24/DevHub/actions/workflows/ci.yml) [![Live demo](https://img.shields.io/badge/Live-demo-2ea44f?logo=vercel&logoColor=white)](https://dev-hub-one-opal.vercel.app) ![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)

</div>

<p align="center"><img src="assets/thumbnails/devhub-thumb-1-hero.png" alt="DevHub: everything you build, in one calm workspace" width="900"></p>

## Screenshots

<img src="assets/screenshots/dashboard-light.png" alt="Dashboard" width="100%" />

<table>
  <tr>
    <td width="50%"><img src="assets/screenshots/projects-grid.png" alt="Projects" width="100%" /></td>
    <td width="50%"><img src="assets/screenshots/project-board.png" alt="Kanban board" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screenshots/notes-editor.png" alt="Markdown notes" width="100%" /></td>
    <td width="50%"><img src="assets/screenshots/vault.png" alt="Encrypted vault" width="100%" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screenshots/admin-audit.png" alt="Admin audit log" width="100%" /></td>
    <td width="50%"><img src="assets/screenshots/dashboard-dark.png" alt="Dark theme" width="100%" /></td>
  </tr>
</table>

## Features

| Capability | Highlights |
| :--- | :--- |
| **Dashboard** | Greeting, 14-day activity graph, Quick Tools widget, live health pulse, and active metrics. |
| **Project Hub** | Group tasks, technical docs, links, files, and credentials under projects with progress indicators. |
| **Task Management** | Switch between **Kanban Board**, **Grouped List**, **Timeline** and **Calendar** views. |
| **Notes & Specs** | Split-pane Markdown editor, code blocks, folder trees, and autosave. |
| **Snippet Manager** | Syntax-highlighted code bank with search across code bodies, language filtering, and 1-tap copy. |
| **Encrypted Vault** | Secret storage with AES-256-GCM, auto-lock countdown (30s), and zero log persistence. |
| **Cloud Files** | Direct uploads to Supabase Storage with progress bars, MIME categorisation, and 60-second signed URLs. |
| **Quick Links** | URL bookmarks that auto-detect GitHub, Vercel, Supabase, Figma, and documentation endpoints. |
| **Build Tracker** | Log releases with git branch, commit hash, platform target, artifact links, and changelog notes. |
| **Global Search** | Instant modal search with <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd> across all projects, tasks, notes, and code. |

## Functions (CRUD & auditing)

| Module | Create | Read | Update | Delete | Audited |
|---|:--:|:--:|:--:|:--:|:--:|
| Projects (+ pulse) | ✅ | ✅ | ✅ | owner / admin | ✅ |
| Tasks | ✅ | ✅ | ✅ | ✅ | ✅ |
| Notes | ✅ | ✅ | ✅ | ✅ | ✅ |
| Files | ✅ | ✅ signed URLs | ✅ | ✅ | ✅ |
| Links | ✅ | ✅ | ✅ | ✅ | ✅ |
| Credentials vault | ✅ | ✅ masked, reveal logged | ✅ | ✅ | ✅ |
| Builds + artifacts | ✅ | ✅ | ✅ | ✅ | ✅ |
| Snippets & tags | ✅ | ✅ | ✅ | ✅ | ✅ |
| Users (admin only) | ✅ | ✅ | ✅ role / active / password | deactivate | ✅ |

## Roles

- **admin**: manages users, sees all projects and the audit log.
- **user**: works only inside their own or shared projects.

## Project structure

```
src/
├── app/          Routes: page metadata, URL parameters, layouts. Each page renders one feature view.
├── features/     One folder per area (projects, tasks, notes, vault…)
│   └── <name>/
│       ├── <name>-view.tsx   The screen: loads data, holds filters and dialogs
│       ├── schema.ts         Form rules, and mapping to and from the API
│       └── components/       The form, cards, rows and tables of this area
├── components/   Shared UI: ui/ (buttons, fields, dialogs), shared/ (pickers, badges, query states), shell/ (navigation)
├── hooks/        Shared behavior: loading data, saving with feedback, delete confirmation, dialogs
├── lib/          API client, API types, labels, formatting. No UI.
└── config/       Navigation
```

Imports point one way, `app → features → components → hooks → lib`, and ESLint enforces it.
