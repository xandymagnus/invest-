# Contributing

## Development Environment

Invest+ is a static, browser-based application. Open `frontend/public/index.html` through a local HTTP server, not directly through `file://`, so ES Modules load correctly.

## Making Changes

1. Create a focused branch.
2. Keep related HTML, JavaScript, CSS, tests, and documentation together.
3. Preserve the existing ES Module and feature-oriented structure.
4. Use meaningful commit messages.
5. Update this documentation when behavior or paths change.

## Source Conventions

- JavaScript uses `camelCase` variables and functions.
- Files use `camelCase` names.
- HTML IDs and CSS classes use descriptive `kebab-case`.
- Four spaces are used for JavaScript and HTML indentation.
- JavaScript statements use semicolons and double quotes.

Refer to [Code Style](CODE_STYLE.md) for details.

## Testing

The repository contains frontend test files, but it does not currently include a package script or configured test runner. Before adding a dependency or changing test infrastructure, document the chosen runner and commands in `README.md` and `frontend/package.json`.

## Documentation

Technical documentation lives in `docs/`. Keep it synchronized with:

- Implemented features.
- Public file and folder paths.
- JavaScript model and module behavior.
- Planned features that remain unimplemented.

Do not present placeholder files or planned services as active functionality.