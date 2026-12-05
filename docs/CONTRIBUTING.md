# Contributing

## Development Setup

The currently runnable application is the static frontend. Serve `frontend/public/` with a local HTTP server and open `frontend/public/index.html`; do not open it using `file://`, because its JavaScript entry uses browser ES Modules.

The backend tree is scaffolding only. No backend dependencies, application startup command, API, or database setup are currently available.

## Changes

1. Make a focused change in the relevant frontend or planned backend area.
2. Keep implementation, tests, and documentation consistent.
3. Follow the established feature-oriented frontend layout and Python package paths.
4. Update docs when module behavior, project paths, commands, or dependencies change.
5. Distinguish implemented functionality from empty placeholders.

See [Code Style](CODE_STYLE.md) for current conventions.

## Tests and Dependencies

Test files exist under `tests/frontend/`, but they are empty. `frontend/package.json` is also empty, so no test runner or test command is configured. Backend test requirements and environment template files are empty as well.

When adding a test framework or runtime dependency, include the required manifest and executable command, then document and run the relevant checks.

## Environment and Secrets

The environment example files are empty. If configuration is added, document the variable names and safe local setup without committing secret values.

## Documentation

Project documentation is in `docs/`. Keep the overview, architecture, project tree, API/database status, data model, and roadmap in sync. Do not describe a filename or directory scaffold as implemented behavior.
